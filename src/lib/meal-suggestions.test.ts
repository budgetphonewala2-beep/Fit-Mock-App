import { describe, expect, it } from "vitest";
import {
  applySuggestion,
  buildAliasIndex,
  extractCurrentSegment,
  suggestForText,
} from "@/lib/meal-suggestions";
import { foodCatalog } from "@/lib/nutrition-dataset";

const index = buildAliasIndex(foodCatalog);

describe("extractCurrentSegment", () => {
  it("returns the whole text when there's one item", () => {
    expect(extractCurrentSegment("gobi")).toBe("gobi");
  });

  it("returns the last segment after a comma", () => {
    expect(extractCurrentSegment("2 roti, gobi")).toBe("gobi");
  });

  it("returns the last segment after a + separator", () => {
    expect(extractCurrentSegment("paneer + gobi masala")).toBe("gobi masala");
  });

  it("splits on 'and' and 'with'", () => {
    expect(extractCurrentSegment("rice and gobi")).toBe("gobi");
    expect(extractCurrentSegment("naan with dal")).toBe("dal");
  });

  it("returns empty for empty input", () => {
    expect(extractCurrentSegment("")).toBe("");
  });
});

describe("suggestForText", () => {
  it("suggests the common gobi dishes for a bare 'gobi'", () => {
    const suggestions = suggestForText("gobi", index).map((s) => s.itemId);
    // Catalog has aloo-gobi, gobi-paratha, gobi-masala, gobi-manchurian etc.
    // Any order is fine as long as the chip row doesn't come back empty.
    expect(suggestions.length).toBeGreaterThan(0);
    expect(suggestions).toEqual(
      expect.arrayContaining(["gobi-masala"]),
    );
  });

  it("keeps the quantity prefix out of the matching logic", () => {
    // "50 g gobi" and "gobi" should surface the same top suggestion so the
    // chip row still helps a user who already typed a weight.
    const bare = suggestForText("gobi", index).map((s) => s.itemId);
    const withQty = suggestForText("50 g gobi", index).map((s) => s.itemId);
    expect(withQty[0]).toBe(bare[0]);
  });

  it("completes a multi-word token: 'gobi mas' finds gobi masala", () => {
    const suggestions = suggestForText("gobi mas", index).map((s) => s.itemId);
    expect(suggestions[0]).toBe("gobi-masala");
  });

  it("filters out an alias already present elsewhere in the meal", () => {
    const suggestions = suggestForText("gobi masala, gobi", index).map(
      (s) => s.itemId,
    );
    // gobi-masala already used -- shouldn't come back as a chip.
    expect(suggestions).not.toContain("gobi-masala");
  });

  it("is quiet for one-letter input so chips don't flicker on every keystroke", () => {
    expect(suggestForText("g", index)).toEqual([]);
  });

  it("is quiet for empty input", () => {
    expect(suggestForText("", index)).toEqual([]);
  });

  it("caps at the limit (default 4)", () => {
    const suggestions = suggestForText("paneer", index);
    expect(suggestions.length).toBeLessThanOrEqual(4);
  });

  it("does not return two chips for the same catalog item", () => {
    // paneer has aliases like "paneer" and "cottage cheese" -- both shouldn't
    // take two of the four chip slots.
    const suggestions = suggestForText("paneer", index);
    const itemIds = suggestions.map((s) => s.itemId);
    expect(new Set(itemIds).size).toBe(itemIds.length);
  });

  it("works across comma-separated inputs: suggests for the tail", () => {
    const suggestions = suggestForText("2 roti, gob", index).map(
      (s) => s.itemId,
    );
    // Any gobi-themed catalog item is a correct top hit; just prove we're
    // suggesting for the tail, not the already-typed "roti".
    expect(suggestions.length).toBeGreaterThan(0);
    expect(suggestions[0]).toMatch(/gobi/);
  });
});

describe("applySuggestion", () => {
  it("replaces the current segment with the chosen alias", () => {
    const entry = suggestForText("gobi mas", index)[0];
    const next = applySuggestion("gobi mas", entry);
    expect(next.toLowerCase()).toContain("gobi masala");
    expect(next.toLowerCase()).not.toContain("gobi mas,");
  });

  it("preserves the prefix (earlier items) when there's one", () => {
    const entry = suggestForText("2 roti, gob", index)[0];
    const next = applySuggestion("2 roti, gob", entry);
    expect(next).toMatch(/^2 roti, /);
    expect(next.toLowerCase()).toContain("gobi");
  });

  it("preserves the quantity prefix on the current segment", () => {
    // Need a suggestion that matches the segment after stripping the weight.
    const entry = suggestForText("50 g gob", index)[0];
    const next = applySuggestion("50 g gob", entry);
    expect(next.toLowerCase()).toMatch(/^50\s*g\s+gobi/);
  });
});
