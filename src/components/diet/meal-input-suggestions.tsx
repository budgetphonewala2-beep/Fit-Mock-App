"use client";

import { useMemo } from "react";
import { foodCatalog } from "@/lib/nutrition-dataset";
import {
  type AliasIndexEntry,
  applySuggestion,
  buildAliasIndex,
  suggestForText,
} from "@/lib/meal-suggestions";

// Build the index once per client render pass. The catalog is a static import
// so the identity is stable across renders and the memo evaluates once.
let cachedIndex: ReturnType<typeof buildAliasIndex> | null = null;
function getIndex() {
  if (!cachedIndex) cachedIndex = buildAliasIndex(foodCatalog);
  return cachedIndex;
}

/**
 * Chip row that sits under the meal textarea. Shows up to `limit` catalog
 * aliases that match the segment the user is typing right now; tapping a
 * chip replaces that segment with the full alias and hands focus back to
 * the input so the user can keep going.
 *
 * Renders nothing when there are no matches, so it doesn't crowd the input
 * for free-form phrases the catalog doesn't cover.
 */
export function MealInputSuggestions({
  rawText,
  onApply,
  limit = 4,
}: {
  rawText: string;
  onApply: (next: string) => void;
  limit?: number;
}) {
  const suggestions = useMemo(() => {
    return suggestForText(rawText, getIndex(), limit);
  }, [rawText, limit]);

  if (suggestions.length === 0) return null;

  function handlePick(entry: AliasIndexEntry) {
    onApply(applySuggestion(rawText, entry));
  }

  return (
    <div
      role="listbox"
      aria-label="Meal suggestions"
      className="mt-2 flex gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {suggestions.map((entry) => (
        <button
          key={`${entry.itemId}:${entry.normalized}`}
          type="button"
          role="option"
          aria-selected="false"
          onClick={() => handlePick(entry)}
          className="shrink-0 rounded-full border border-foreground/10 bg-white px-3 py-1.5 text-[12.5px] font-semibold text-foreground/80 shadow-sm transition active:scale-[0.97] hover:border-primary/30 hover:text-foreground"
        >
          {entry.display}
        </button>
      ))}
    </div>
  );
}
