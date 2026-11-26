import type { FoodCatalogItem } from "@/lib/types";

/**
 * A flat, deduped index of catalog aliases + display names, lowercased so
 * matching is case-insensitive. Each entry remembers the catalog item's id
 * so the chip can carry it through for analytics or future preferences.
 */
export type AliasIndexEntry = {
  display: string; // the exact phrase we'll put into the input
  normalized: string; // lowercased
  itemId: string;
  tokens: string[]; // normalized tokens in display, for scoring
};

export type AliasIndex = AliasIndexEntry[];

function normalize(text: string) {
  return text.toLowerCase().trim();
}

function tokenize(text: string) {
  return normalize(text)
    .split(/[^a-z0-9]+/)
    .filter((token) => token.length > 0);
}

// Catalog aliases are stored lowercase (see createFood), but the item's own
// `name` is Title Case. For display on a chip we want consistent casing, so
// title-case any alias that isn't already a proper phrase. Numbers and
// unit-looking tokens are left alone.
function titleCaseAlias(phrase: string) {
  if (/[A-Z]/.test(phrase)) return phrase;
  return phrase
    .split(/(\s+)/)
    .map((part) => {
      if (/^\s+$/.test(part) || !/[a-z]/.test(part)) return part;
      return part[0].toUpperCase() + part.slice(1);
    })
    .join("");
}

/**
 * Build the alias index once from the full catalog. Dedupes case-insensitively
 * on the alias phrase (so "paneer" doesn't appear three times from three entries
 * that all alias it), keeps the first occurrence, and preserves the catalog's
 * original casing for the chip label.
 */
export function buildAliasIndex(catalog: FoodCatalogItem[]): AliasIndex {
  const seen = new Set<string>();
  const index: AliasIndex = [];

  const push = (display: string, itemId: string) => {
    const normalized = normalize(display);
    if (!normalized || seen.has(normalized)) return;
    seen.add(normalized);
    index.push({
      display: titleCaseAlias(display.trim()),
      normalized,
      itemId,
      tokens: tokenize(display),
    });
  };

  for (const item of catalog) {
    push(item.name, item.id);
    for (const alias of item.aliases) {
      push(alias, item.id);
    }
  }

  return index;
}

// User-typed meal strings often have comma-separated or `+`-separated items.
// The suggestion only cares about the SEGMENT the caret sits in: the user is
// writing "2 roti, gobi" and wants completions for "gobi", not "2 roti".
const SEGMENT_SEPARATOR_RE = /[,+]|\s+(?:and|with)\s+/gi;

/** Returns the last comma- (or "and"/"with"-) separated segment of the text. */
export function extractCurrentSegment(rawText: string): string {
  if (!rawText) return "";
  const segments = rawText.split(SEGMENT_SEPARATOR_RE);
  return (segments[segments.length - 1] ?? "").trimStart();
}

// A user who typed "50 g gobi" shouldn't lose the "50 g" when picking a chip.
// Strip leading quantity + unit (and bare quantity-words like "a", "two") off
// the segment before matching, and remember the prefix so replaceSegment can
// put it back around the chosen alias.
const QUANTITY_PREFIX_RE =
  /^(?:(\d+(?:\.\d+)?|a|an|one|two|three|four|five|six|seven|eight|nine|ten|half)\s*)?(?:(g|gm|gms|grams?|kg|kilograms?|ml|milliliters?|millilitres?|l|liters?|litres?|cup|cups|bowl|bowls|plate|plates|piece|pieces|serving|servings|slice|slices|roti|rotis?|idli|idlis?|dosa|dosas?|katori|katoris?|glass|glasses|tbsp|tsp|tablespoons?|teaspoons?)\s+)?/i;

function splitQuantityPrefix(segment: string): { prefix: string; rest: string } {
  const match = segment.match(QUANTITY_PREFIX_RE);
  if (!match || match[0].length === 0) {
    return { prefix: "", rest: segment };
  }
  return { prefix: match[0], rest: segment.slice(match[0].length) };
}

/**
 * Scores how well a token-level typed query matches an alias entry. Higher is
 * better. The ordering intentionally favours:
 *   1. Full prefix matches ("gobi m" -> "gobi masala")
 *   2. Matches where every typed token appears in the alias ("masala gobi")
 *   3. Shorter aliases over longer when the matches tie (a bare "gobi" ranks
 *      above "cauliflower masala curry")
 * Returns null when the entry is a non-match.
 */
function score(entry: AliasIndexEntry, queryTokens: string[]): number | null {
  if (queryTokens.length === 0) return null;

  // Every query token has to appear as a prefix of some entry token.
  let allHit = true;
  let prefixCoverage = 0;

  for (const q of queryTokens) {
    let hit = false;
    for (const t of entry.tokens) {
      if (t === q) {
        hit = true;
        prefixCoverage += 3;
        break;
      }
      if (t.startsWith(q)) {
        hit = true;
        prefixCoverage += 2;
        break;
      }
      if (t.includes(q)) {
        hit = true;
        prefixCoverage += 1;
        break;
      }
    }
    if (!hit) {
      allHit = false;
      break;
    }
  }

  if (!allHit) return null;

  // Phrase-prefix bonus: the normalized alias starts with the raw query.
  const rawQuery = queryTokens.join(" ");
  const phrasePrefix = entry.normalized.startsWith(rawQuery) ? 10 : 0;

  // Shorter aliases win on ties -- "gobi masala" over "cauliflower masala
  // curry". Penalise length, not harshly.
  const lengthPenalty = Math.min(entry.tokens.length, 6);

  return phrasePrefix + prefixCoverage - lengthPenalty * 0.4;
}

/**
 * Entries that would duplicate something already present in the raw text, so
 * suggesting "gobi masala" when the user has already written "gobi masala,"
 * elsewhere in the meal line adds nothing.
 */
function alreadyUsed(entry: AliasIndexEntry, rawText: string, currentSegment: string): boolean {
  const normalizedRaw = normalize(rawText);
  // Remove the current segment so "gobi" in the token-being-typed doesn't
  // suppress "gobi masala" as a suggestion.
  const withoutCurrent = normalizedRaw.endsWith(normalize(currentSegment))
    ? normalizedRaw.slice(0, normalizedRaw.length - normalize(currentSegment).length)
    : normalizedRaw;
  return withoutCurrent.includes(entry.normalized);
}

/**
 * Up to `limit` suggestions for the segment the user is typing right now.
 */
export function suggestForText(
  rawText: string,
  index: AliasIndex,
  limit = 4,
): AliasIndexEntry[] {
  const segment = extractCurrentSegment(rawText);
  if (!segment) return [];
  const { rest } = splitQuantityPrefix(segment);
  const queryTokens = tokenize(rest);
  if (queryTokens.length === 0) return [];
  // Need at least 2 characters on the first token before we start suggesting,
  // so the chip row doesn't flicker on every keystroke of a long word.
  if (queryTokens[0].length < 2) return [];

  const scored: { entry: AliasIndexEntry; value: number }[] = [];
  for (const entry of index) {
    if (alreadyUsed(entry, rawText, segment)) continue;
    const value = score(entry, queryTokens);
    if (value === null) continue;
    scored.push({ entry, value });
  }

  scored.sort(
    (a, b) =>
      b.value - a.value ||
      a.entry.normalized.length - b.entry.normalized.length ||
      a.entry.normalized.localeCompare(b.entry.normalized),
  );

  // Dedupe on item id -- if two aliases of the same catalog item both match
  // ("cauliflower masala" and "gobi masala"), keep only the better-scoring one
  // so the chip row isn't just four variants of one dish.
  const seenItems = new Set<string>();
  const result: AliasIndexEntry[] = [];
  for (const row of scored) {
    if (seenItems.has(row.entry.itemId)) continue;
    seenItems.add(row.entry.itemId);
    result.push(row.entry);
    if (result.length >= limit) break;
  }
  return result;
}

/**
 * Builds the new text after the user taps a chip: replaces the current
 * segment with (quantity prefix) + chosen alias, keeps everything before the
 * current segment intact. Caller usually appends ", " after this so the user
 * can keep typing the next item.
 */
export function applySuggestion(rawText: string, suggestion: AliasIndexEntry): string {
  const segment = extractCurrentSegment(rawText);
  const { prefix } = splitQuantityPrefix(segment);
  const base = rawText.slice(0, rawText.length - segment.length);
  const replacement = `${prefix}${suggestion.display}`;
  return `${base}${replacement}`;
}
