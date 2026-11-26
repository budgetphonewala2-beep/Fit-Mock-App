import { describe, expect, it } from "vitest";
import { foodCatalog } from "@/lib/nutrition-dataset";

function findById(id: string) {
  const item = foodCatalog.find((entry) => entry.id === id);
  if (!item) throw new Error(`Food catalog entry "${id}" not found`);
  return item;
}

/**
 * Spot-check per-100 g values for a set of high-frequency new entries, and
 * nail down portion grams. These numbers come from IFCT 2017 (ICMR-NIN) and
 * NIN "Dietary Guidelines for Indians" household measures, cross-checked
 * against Nutritionix dish rows. A wrong edit here fails CI instead of
 * silently inflating macros on a user's share card.
 *
 * Ranges are tight enough to catch a real regression (a 2x portion weight
 * or a swapped profile) but wide enough that a legitimate IFCT revision
 * doesn't force a test change on the same day.
 */
describe("Indian catalog spot-checks", () => {
  it("methi paratha reads around 265 kcal / 100 g at 80 g per paratha", () => {
    // Was 937 kcal for 3 methi paratha before the fix (110 g per paratha on
    // the stuffed-bread profile). Guard against regressing.
    const item = findById("methi-paratha");
    expect(item.nutritionPer100g.calories).toBeGreaterThanOrEqual(240);
    expect(item.nutritionPer100g.calories).toBeLessThanOrEqual(290);
    expect(item.portions[0].grams).toBeLessThanOrEqual(90);
    expect(item.portions[0].grams).toBeGreaterThanOrEqual(65);
  });

  it("thepla rides the same leaves-paratha profile, not stuffed-bread", () => {
    const item = findById("thepla");
    // Leaf-in-dough flatbread, not a potato-stuffed one -- should land in
    // the 250-280 kcal/100 g band.
    expect(item.nutritionPer100g.calories).toBeLessThanOrEqual(285);
    expect(item.nutritionPer100g.calories).toBeGreaterThanOrEqual(245);
  });

  it("dal tadka portion is a real bowl, not a cup", () => {
    const item = findById("dal-tadka");
    expect(item.portions[0].grams).toBe(180);
    // Cooked dal sits around 110-140 kcal per 100 g in IFCT.
    expect(item.nutritionPer100g.calories).toBeGreaterThanOrEqual(100);
    expect(item.nutritionPer100g.calories).toBeLessThanOrEqual(150);
    expect(item.nutritionPer100g.proteinG).toBeGreaterThanOrEqual(5);
  });

  it("samosa is logged by piece, ~60 g each", () => {
    const item = findById("samosa");
    expect(item.portions[0].grams).toBe(60);
    // A single samosa should land around 170-180 kcal; the per-100 g value
    // sits in the 270-310 range (fried, filled with potato).
    expect(item.nutritionPer100g.calories).toBeGreaterThanOrEqual(270);
    expect(item.nutritionPer100g.calories).toBeLessThanOrEqual(310);
  });

  it("gulab jamun uses the sweet-fried profile, 60 g for 2 pieces", () => {
    const item = findById("gulab-jamun");
    expect(item.portions[0].grams).toBe(60);
    expect(item.nutritionPer100g.calories).toBeGreaterThanOrEqual(360);
    expect(item.nutritionPer100g.calories).toBeLessThanOrEqual(420);
  });

  it("sweet lassi is per-100 ml, served in a 250 ml glass", () => {
    const item = findById("lassi-sweet");
    expect(item.portions[0].grams).toBe(250);
    expect(item.portions[0].unit).toBe("milliliter");
    expect(item.nutritionPer100g.calories).toBeGreaterThanOrEqual(90);
    expect(item.nutritionPer100g.calories).toBeLessThanOrEqual(130);
  });

  it("masala chai is a 150 ml cup, not a 250 ml glass", () => {
    const item = findById("masala-chai");
    expect(item.portions[0].grams).toBe(150);
    expect(item.nutritionPer100g.calories).toBeLessThanOrEqual(70);
  });

  it("butter chicken keeps its paneer-curry-weight profile", () => {
    // Exists from before this batch -- make sure the new file didn't
    // overwrite it with something lighter by accident.
    const item = findById("butter-chicken");
    expect(item.nutritionPer100g.calories).toBeGreaterThanOrEqual(170);
  });

  it("palak sabzi reads lighter than a potato sabzi", () => {
    // Guard against saag landing on the heavier vegCurry profile again.
    const palak = findById("palak-sabzi");
    const aloo = findById("aloo-matar");
    expect(palak.nutritionPer100g.calories).toBeLessThan(
      aloo.nutritionPer100g.calories + 10,
    );
    expect(palak.nutritionPer100g.calories).toBeLessThanOrEqual(100);
  });

  it("every new dal entry pours into a 180 g bowl portion", () => {
    for (const id of [
      "dal-tadka",
      "dal-fry",
      "moong-dal",
      "toor-dal",
      "chana-dal-cooked",
      "masoor-dal",
      "urad-dal",
      "panchmel-dal",
      "dal-palak",
    ]) {
      const item = findById(id);
      expect(item.portions[0].grams, `${id} bowl weight`).toBe(180);
    }
  });
});
