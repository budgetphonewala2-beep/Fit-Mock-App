import type { FoodCatalogItem, FoodSource } from "@/lib/types";

type NutritionSeed = FoodCatalogItem["nutritionPer100g"];

const DATASET_SOURCE: FoodSource = "dataset-import";

const VEG_TAGS = ["vegan", "vegetarian"];
const DAIRY_TAGS = ["vegetarian", "dairy"];
const MEAT_TAGS = ["meat"];

function nutrition(
  calories: number,
  proteinG: number,
  carbsG: number,
  fatsG: number,
  fiberG: number,
  calcium = 25,
  iron = 1.1,
  vitaminB12 = 0,
): NutritionSeed {
  return {
    calories,
    proteinG,
    carbsG,
    fatsG,
    fiberG,
    micros: {
      calcium,
      iron,
      fiber: fiberG,
      vitaminB12,
    },
  };
}

function createFood(args: {
  id: string;
  name: string;
  aliases: string[];
  tags: string[];
  nutritionPer100g: NutritionSeed;
  portionLabel: string;
  portionUnit: string;
  portionGrams: number;
  portionAliases?: string[];
  source?: FoodSource;
}): FoodCatalogItem {
  return {
    id: args.id,
    name: args.name,
    aliases: args.aliases.map((alias) => alias.toLowerCase()),
    source: args.source ?? DATASET_SOURCE,
    nutritionPer100g: args.nutritionPer100g,
    portions: [
      {
        label: args.portionLabel,
        quantity: 1,
        unit: args.portionUnit,
        grams: args.portionGrams,
        aliases: (args.portionAliases ?? []).map((alias) => alias.toLowerCase()),
      },
      {
        label: "100 gram",
        quantity: 100,
        unit: "gram",
        grams: 100,
        aliases: [],
      },
    ],
    tags: args.tags,
  };
}

function bowl(
  id: string,
  name: string,
  aliases: string[],
  tags: string[],
  nutritionPer100g: NutritionSeed,
  portionGrams = 180,
) {
  return createFood({
    id,
    name,
    aliases,
    tags,
    nutritionPer100g,
    portionLabel: "1 bowl",
    portionUnit: "bowl",
    portionGrams,
    portionAliases: ["cup", "serving"],
  });
}

function plate(
  id: string,
  name: string,
  aliases: string[],
  tags: string[],
  nutritionPer100g: NutritionSeed,
  portionGrams = 220,
) {
  return createFood({
    id,
    name,
    aliases,
    tags,
    nutritionPer100g,
    portionLabel: "1 plate",
    portionUnit: "plate",
    portionGrams,
    portionAliases: ["serving"],
  });
}

function serving(
  id: string,
  name: string,
  aliases: string[],
  tags: string[],
  nutritionPer100g: NutritionSeed,
  portionGrams = 150,
  portionLabel = "1 serving",
) {
  return createFood({
    id,
    name,
    aliases,
    tags,
    nutritionPer100g,
    portionLabel,
    portionUnit: "serving",
    portionGrams,
  });
}

function fruit(
  id: string,
  name: string,
  aliases: string[],
  nutritionPer100g: NutritionSeed,
  portionGrams: number,
  portionLabel = "1 medium",
) {
  return createFood({
    id,
    name,
    aliases,
    tags: VEG_TAGS,
    nutritionPer100g,
    portionLabel,
    portionUnit: "piece",
    portionGrams,
    portionAliases: ["serving", "piece", "fruit"],
  });
}

// Common fruits (USDA per-100g values). These were missing from the catalog,
// so the AI parser dropped them to "unmatched" and logged 0 kcal.
const fruits: FoodCatalogItem[] = [
  fruit("blueberry", "Blueberries", ["blueberry", "blueberries"], nutrition(57, 0.7, 14.5, 0.3, 2.4, 6, 0.3), 148, "1 cup"),
  fruit("strawberry", "Strawberries", ["strawberry", "strawberries"], nutrition(32, 0.7, 7.7, 0.3, 2, 16, 0.4), 152, "1 cup"),
  fruit("raspberry", "Raspberries", ["raspberry", "raspberries"], nutrition(52, 1.2, 11.9, 0.7, 6.5, 25, 0.7), 123, "1 cup"),
  fruit("blackberry", "Blackberries", ["blackberry", "blackberries"], nutrition(43, 1.4, 9.6, 0.5, 5.3, 29, 0.6), 144, "1 cup"),
  fruit("apple", "Apple", ["apple"], nutrition(52, 0.3, 13.8, 0.2, 2.4, 6, 0.1), 182),
  fruit("orange", "Orange", ["orange"], nutrition(47, 0.9, 11.8, 0.1, 2.4, 40, 0.1), 131),
  fruit("mango", "Mango", ["mango"], nutrition(60, 0.8, 15, 0.4, 1.6, 11, 0.2), 200, "1 cup"),
  fruit("grapes", "Grapes", ["grape", "grapes"], nutrition(69, 0.7, 18, 0.2, 0.9, 10, 0.4), 151, "1 cup"),
  fruit("pomegranate", "Pomegranate", ["pomegranate", "anar"], nutrition(83, 1.7, 18.7, 1.2, 4, 10, 0.3), 174, "1 cup arils"),
  fruit("watermelon", "Watermelon", ["watermelon"], nutrition(30, 0.6, 7.6, 0.2, 0.4, 7, 0.2), 152, "1 cup"),
  fruit("papaya", "Papaya", ["papaya", "papita"], nutrition(43, 0.5, 11, 0.3, 1.7, 20, 0.3), 145, "1 cup"),
  fruit("guava", "Guava", ["guava", "amrud"], nutrition(68, 2.6, 14, 1, 5.4, 18, 0.3), 165, "1 cup"),
  fruit("pineapple", "Pineapple", ["pineapple", "ananas"], nutrition(50, 0.5, 13, 0.1, 1.4, 13, 0.3), 165, "1 cup"),
  fruit("kiwi", "Kiwi", ["kiwi", "kiwifruit"], nutrition(61, 1.1, 15, 0.5, 3, 34, 0.3), 69),
  fruit("pear", "Pear", ["pear"], nutrition(57, 0.4, 15, 0.1, 3.1, 9, 0.2), 178),
  fruit("peach", "Peach", ["peach"], nutrition(39, 0.9, 10, 0.3, 1.5, 6, 0.3), 150),
  fruit("plum", "Plum", ["plum"], nutrition(46, 0.7, 11, 0.3, 1.4, 6, 0.2), 66),
  fruit("cherry", "Cherries", ["cherry", "cherries"], nutrition(63, 1.1, 16, 0.2, 2.1, 13, 0.4), 138, "1 cup"),
  fruit("avocado", "Avocado", ["avocado"], nutrition(160, 2, 8.5, 14.7, 6.7, 12, 0.6), 150, "1/2 fruit"),
  fruit("cantaloupe", "Muskmelon", ["cantaloupe", "muskmelon", "melon"], nutrition(34, 0.8, 8.2, 0.2, 0.9, 9, 0.2), 160, "1 cup"),
  fruit("grapefruit", "Grapefruit", ["grapefruit"], nutrition(42, 0.8, 11, 0.1, 1.6, 22, 0.1), 123, "1/2 fruit"),
];

const profiles = {
  lightBreakfast: nutrition(132, 3.6, 23, 3.8, 2.4, 18, 1.1),
  savorySnack: nutrition(208, 5.8, 28, 8.2, 3.2, 24, 1.5),
  streetFood: nutrition(242, 6.7, 33, 9.4, 3.8, 30, 1.7),
  stuffedBread: nutrition(284, 8.4, 38, 10.6, 4.4, 42, 2),
  // Leaves kneaded into the dough, not a potato filling, and lightly oiled
  // on the tawa -- so a methi paratha or thepla is closer to a thicker roti
  // than to an aloo/gobi paratha. Separate profile so the two families don't
  // read the same calories.
  leavesParatha: nutrition(265, 7.5, 39, 7.8, 5, 50, 2.2),
  // Gourd- and leaf-family sabzi: lauki, tori, kaddu, karela, cabbage, saag.
  // Lighter than the generic veg curry because the vegetable itself carries
  // less starch and the recipe uses minimal oil (IFCT 2017 veg preparations).
  lightVegCurry: nutrition(85, 2.6, 9, 4, 3.2, 38, 1.1),
  // Deep-fried breakfast breads (bhatura, puri, luchi): refined-flour dough
  // soaked in oil during frying. IFCT H051 (puri) + NIN recipe weight; a
  // puri weighs ~25-30 g cooked, a bhatura ~60-70 g.
  friedBread: nutrition(360, 8, 45, 15, 2.5, 20, 1.5),
  // Indian sweets, by family. Aligned to IFCT 2017 sweet-category averages
  // cross-checked with Nutritionix dish rows.
  // Fried syrup-soaked (gulab jamun, jalebi, imarti).
  sweetFried: nutrition(390, 5, 55, 17, 1, 70, 1.5, 0.3),
  // Dry ghee/khoya/besan sweets (laddu, barfi, kaju katli, soan papdi).
  sweetDry: nutrition(450, 9, 55, 22, 2, 60, 2, 0.3),
  // Milk-based puddings (kheer, phirni, rabri, payasam).
  sweetMilk: nutrition(165, 4.5, 24, 5, 0.5, 125, 0.4, 0.5),
  // Fresh chhena sweets (rasgulla, sondesh, rasmalai, mishti doi).
  sweetSoft: nutrition(220, 7, 35, 6, 0.3, 125, 0.5, 0.3),
  // Halwa family (rava, gajar, moong dal) -- ghee + sugar + base.
  sweetHalwa: nutrition(320, 5, 40, 16, 2, 80, 1.5, 0.3),
  // Lassi and milk-based drinks (per 100 ml). Sweet lassi assumes ~3 tsp
  // sugar; salted lassi is listed separately.
  lassiSweet: nutrition(110, 3, 18, 3, 0, 110, 0.1, 0.4),
  lassiSalted: nutrition(55, 3, 5, 2.5, 0, 100, 0.1, 0.4),
  // Hot chai/coffee with milk and sugar, per 100 ml.
  chaiCoffeeMilky: nutrition(55, 1.5, 7, 2, 0, 50, 0.1, 0.2),
  // Water-based cooling drinks (nimbu paani, jaljeera), per 100 ml.
  coolingDrink: nutrition(22, 0.2, 5.3, 0, 0.1, 10, 0.1),
  // Fried savory snacks (chivda, mathri, murukku, chakli).
  friedSnack: nutrition(510, 10, 55, 28, 3, 80, 2.5),
  // Very rich fried snacks dominated by gram flour + oil (bhujia, sev).
  richFriedSnack: nutrition(560, 18, 40, 35, 3, 60, 3),
  dalCurry: nutrition(118, 6.2, 15.4, 3.1, 4.7, 44, 2.2),
  vegCurry: nutrition(108, 3.7, 12.6, 4.9, 3.9, 36, 1.4),
  paneerCurry: nutrition(168, 9.4, 7.9, 11.7, 2.2, 182, 0.9, 0.3),
  riceDish: nutrition(166, 4.2, 28.5, 4.1, 2.2, 22, 1.1),
  vegBiryani: nutrition(181, 4.8, 28.1, 5.5, 2.5, 24, 1.2),
  chickenBiryani: nutrition(196, 10.9, 24.3, 7.5, 1.8, 20, 1.4, 0.2),
  meatCurry: nutrition(191, 15.1, 6.2, 12.1, 1.2, 22, 1.6, 0.4),
  fishDish: nutrition(174, 16.1, 5.5, 9.1, 0.8, 30, 1.2, 1),
  eggDish: nutrition(156, 10, 5.4, 10, 1, 46, 1.4, 0.9),
  southTiffin: nutrition(154, 4.5, 24, 4.4, 2.1, 18, 1.1),
  indoChinese: nutrition(182, 5.6, 26.2, 6.4, 2),
  northeastMeat: nutrition(204, 16.4, 5.2, 12.9, 1.1, 20, 1.8, 0.3),
  eastFish: nutrition(169, 15.6, 6.1, 8.8, 0.9, 28, 1.4, 0.9),
  internationalPizza: nutrition(266, 11, 33, 10.1, 2.4, 162, 2.1, 0.5),
  internationalBurger: nutrition(249, 12.4, 23.8, 10.9, 1.9, 82, 2.1, 0.4),
  internationalPasta: nutrition(166, 6.6, 27.1, 3.6, 1.8, 24, 1.2, 0.2),
  richPasta: nutrition(208, 8.5, 25.2, 8.6, 1.8, 74, 1.4, 0.3),
  internationalSalad: nutrition(124, 4.9, 10.2, 7.1, 2.7, 44, 1.3, 0.2),
  asianSoup: nutrition(109, 5.3, 13.2, 4, 1.2, 18, 1.1, 0.2),
  asianNoodles: nutrition(174, 6.2, 28.1, 5.4, 1.8, 16, 1.1, 0.2),
  texMex: nutrition(216, 7.8, 23.5, 9.8, 2.8, 48, 1.5, 0.2),
  middleEast: nutrition(214, 8.7, 24.2, 9.4, 2.9, 58, 1.7, 0.1),
  proteinMain: nutrition(182, 18.2, 4.5, 9.2, 0.6, 20, 1.2, 0.9),
  breakfastSweet: nutrition(238, 6.4, 32, 9.4, 1.6, 38, 1.2, 0.5),
  mediterraneanMain: nutrition(193, 7, 26.1, 7.4, 1.8, 28, 1.4, 0.3),
  potatoSide: nutrition(112, 2.2, 18.6, 3.4, 1.5, 12, 0.6),
};

const westIndia: FoodCatalogItem[] = [
  bowl("poha", "Poha", ["poha", "kanda poha", "indori poha"], VEG_TAGS, profiles.lightBreakfast, 180),
  bowl("upma", "Semolina Upma", ["upma", "rava upma", "semolina upma"], VEG_TAGS, profiles.lightBreakfast, 180),
  bowl("sabudana-khichdi", "Sabudana Khichdi", ["sabudana khichdi", "sago khichdi"], VEG_TAGS, profiles.savorySnack, 180),
  bowl("misal-pav", "Misal Pav", ["misal pav", "misal"], VEG_TAGS, profiles.streetFood, 220),
  plate("pav-bhaji", "Pav Bhaji", ["pav bhaji"], VEG_TAGS, profiles.streetFood, 240),
  serving("vada-pav", "Vada Pav", ["vada pav"], VEG_TAGS, profiles.streetFood, 140, "1 piece"),
  serving("dabeli", "Dabeli", ["dabeli", "kutchi dabeli"], VEG_TAGS, profiles.streetFood, 145, "1 piece"),
  serving("dhokla", "Dhokla", ["dhokla", "khaman dhokla", "khaman"], VEG_TAGS, profiles.savorySnack, 120, "4 pieces"),
  serving("khandvi", "Khandvi", ["khandvi"], VEG_TAGS, profiles.savorySnack, 120, "6 rolls"),
  serving("fafda", "Fafda", ["fafda"], VEG_TAGS, profiles.savorySnack, 100, "1 serving"),
  serving("handvo", "Handvo", ["handvo"], VEG_TAGS, profiles.savorySnack, 130, "1 slice"),
  serving("thepla", "Thepla", ["thepla", "methi thepla"], VEG_TAGS, profiles.leavesParatha, 100, "2 thepla"),
  serving("khakhra", "Khakhra", ["khakhra"], VEG_TAGS, nutrition(410, 11, 62, 12, 8, 32, 3), 40, "2 khakhra"),
  bowl("sev-usal", "Sev Usal", ["sev usal", "usal"], VEG_TAGS, profiles.streetFood, 200),
  bowl("dal-dhokli", "Dal Dhokli", ["dal dhokli"], VEG_TAGS, profiles.dalCurry, 220),
  bowl("matki-usal", "Matki Usal", ["matki usal"], VEG_TAGS, profiles.dalCurry, 180),
  plate("zunka-bhakri", "Zunka Bhakri", ["zunka bhakri", "jhunka bhakri"], VEG_TAGS, profiles.vegCurry, 220),
  plate("pithla-bhakri", "Pithla Bhakri", ["pithla bhakri"], VEG_TAGS, profiles.vegCurry, 220),
  serving("thalipeeth", "Thalipeeth", ["thalipeeth"], VEG_TAGS, profiles.stuffedBread, 120, "1 thalipeeth"),
  bowl("undhiyu", "Undhiyu", ["undhiyu"], VEG_TAGS, profiles.vegCurry, 180),
  plate("kachori-sabzi", "Kachori Sabzi", ["kachori sabzi"], VEG_TAGS, profiles.streetFood, 220),
  plate("samosa-chaat", "Samosa Chaat", ["samosa chaat"], VEG_TAGS, profiles.streetFood, 200),
  plate("ragda-pattice", "Ragda Pattice", ["ragda pattice"], VEG_TAGS, profiles.streetFood, 220),
  plate("pani-puri", "Pani Puri", ["pani puri", "golgappa"], VEG_TAGS, profiles.streetFood, 150),
  plate("bhel-puri", "Bhel Puri", ["bhel puri", "bhel"], VEG_TAGS, profiles.streetFood, 160),
  plate("sev-puri", "Sev Puri", ["sev puri"], VEG_TAGS, profiles.streetFood, 160),
  serving("frankie", "Frankie", ["frankie", "veg frankie"], VEG_TAGS, profiles.streetFood, 180, "1 roll"),
  serving("kati-roll", "Kati Roll", ["kati roll", "kathi roll"], MEAT_TAGS, profiles.streetFood, 180, "1 roll"),
  plate("dal-baati-churma", "Dal Baati Churma", ["dal baati churma", "dal bati churma"], VEG_TAGS, profiles.streetFood, 260),
  bowl("gatte-ki-sabzi", "Gatte Ki Sabzi", ["gatte ki sabzi", "gatta curry"], VEG_TAGS, profiles.vegCurry, 180),
];

const northIndia: FoodCatalogItem[] = [
  serving("aloo-paratha", "Aloo Paratha", ["aloo paratha"], VEG_TAGS, profiles.stuffedBread, 120, "1 paratha"),
  serving("gobi-paratha", "Gobi Paratha", ["gobi paratha"], VEG_TAGS, profiles.stuffedBread, 120, "1 paratha"),
  serving("methi-paratha", "Methi Paratha", ["methi paratha"], VEG_TAGS, profiles.leavesParatha, 80, "1 paratha"),
  // Grated mooli (radish) stuffed in a wheat-flour paratha. Mooli is
  // mostly water, so this sits lighter than aloo/gobi paratha. Portion
  // 100 g per paratha (IFCT household measure for stuffed paratha).
  serving(
    "mooli-paratha",
    "Mooli Paratha",
    ["mooli paratha", "muli paratha", "radish paratha", "daikon paratha", "mooli ka paratha"],
    VEG_TAGS,
    profiles.leavesParatha,
    100,
    "1 paratha",
  ),
  // Paneer stuffed; richer and heavier than veg parathas. IFCT 2017
  // paneer + wheat-flour composite; Nutritionix cross-check.
  serving(
    "paneer-paratha",
    "Paneer Paratha",
    ["paneer paratha", "cottage cheese paratha", "paneer ka paratha"],
    DAIRY_TAGS,
    nutrition(310, 11, 32, 14, 3, 160, 1.8, 0.4),
    120,
    "1 paratha",
  ),
  // Egg stuffed / egg-topped paratha, popular as a street-breakfast item.
  serving(
    "egg-paratha",
    "Egg Paratha",
    ["egg paratha", "anda paratha"],
    MEAT_TAGS,
    nutrition(275, 10, 30, 11, 2.4, 50, 2, 0.5),
    120,
    "1 paratha",
  ),
  // Minced chicken keema stuffed in a wheat paratha.
  serving(
    "chicken-paratha",
    "Chicken Paratha",
    ["chicken paratha", "chicken keema paratha", "murgh paratha"],
    MEAT_TAGS,
    nutrition(290, 13, 28, 13, 2, 42, 2.2, 0.4),
    130,
    "1 paratha",
  ),
  // Hand-crushed layered naan drenched in ghee, stuffed with paneer /
  // potato. Signature Delhi street-food portion.
  serving(
    "chur-chur-naan",
    "Chur Chur Naan",
    ["chur chur naan", "churchur naan", "amritsari chur chur naan"],
    DAIRY_TAGS,
    nutrition(335, 9, 42, 14, 2.4, 60, 2),
    140,
    "1 naan",
  ),
  serving(
    "pyaz-paratha",
    "Pyaz Paratha",
    [
      "pyaz paratha",
      "pyaaz paratha",
      "pyaj paratha",
      "piyaz paratha",
      "piaz paratha",
      "onion paratha",
    ],
    VEG_TAGS,
    profiles.stuffedBread,
    110,
    "1 paratha",
  ),
  serving("stuffed-naan", "Stuffed Naan", ["stuffed naan", "naan"], DAIRY_TAGS, profiles.stuffedBread, 90, "1 naan"),
  serving("kulcha", "Kulcha", ["kulcha", "amritsari kulcha"], VEG_TAGS, profiles.stuffedBread, 100, "1 kulcha"),
  plate("chole-bhature", "Chole Bhature", ["chole bhature"], VEG_TAGS, profiles.streetFood, 250),
  plate("chole-kulche", "Chole Kulche", ["chole kulche"], VEG_TAGS, profiles.streetFood, 220),
  plate("rajma-chawal", "Rajma Chawal", ["rajma chawal"], VEG_TAGS, profiles.riceDish, 240),
  bowl("dal-makhani", "Dal Makhani", ["dal makhani"], DAIRY_TAGS, profiles.dalCurry, 180),
  bowl("palak-paneer", "Palak Paneer", ["palak paneer"], DAIRY_TAGS, profiles.paneerCurry, 180),
  bowl("matar-paneer", "Matar Paneer", ["matar paneer"], DAIRY_TAGS, profiles.paneerCurry, 180),
  bowl("kadai-paneer", "Kadai Paneer", ["kadai paneer"], DAIRY_TAGS, profiles.paneerCurry, 180),
  bowl("shahi-paneer", "Shahi Paneer", ["shahi paneer"], DAIRY_TAGS, profiles.paneerCurry, 180),
  bowl("paneer-butter-masala", "Paneer Butter Masala", ["paneer butter masala"], DAIRY_TAGS, profiles.paneerCurry, 180),
  bowl("methi-matar-malai", "Methi Matar Malai", ["methi matar malai"], DAIRY_TAGS, profiles.paneerCurry, 180),
  bowl("malai-kofta", "Malai Kofta", ["malai kofta"], DAIRY_TAGS, profiles.paneerCurry, 180),
  bowl("aloo-gobi", "Aloo Gobi", ["aloo gobi"], VEG_TAGS, profiles.vegCurry, 180),
  bowl("bhindi-masala", "Bhindi Masala", ["bhindi masala"], VEG_TAGS, profiles.vegCurry, 180),
  bowl("baingan-bharta", "Baingan Bharta", ["baingan bharta"], VEG_TAGS, profiles.vegCurry, 180),
  bowl("veg-jalfrezi", "Veg Jalfrezi", ["veg jalfrezi", "vegetable jalfrezi"], VEG_TAGS, profiles.vegCurry, 180),
  bowl("mix-veg-curry", "Mix Veg Curry", ["mix veg curry", "mixed vegetable curry"], VEG_TAGS, profiles.vegCurry, 180),
  bowl("dum-aloo", "Dum Aloo", ["dum aloo"], VEG_TAGS, profiles.vegCurry, 180),
  bowl("kadhi-pakora", "Kadhi Pakora", ["kadhi pakora", "kadhi"], DAIRY_TAGS, profiles.dalCurry, 180),
  bowl("sarson-ka-saag", "Sarson Ka Saag", ["sarson ka saag"], VEG_TAGS, profiles.vegCurry, 180),
  serving("makki-ki-roti", "Makki Ki Roti", ["makki ki roti"], VEG_TAGS, nutrition(260, 6.2, 46, 5.4, 7.6, 18, 2.2), 70, "1 roti"),
  bowl("amritsari-chole", "Amritsari Chole", ["amritsari chole"], VEG_TAGS, profiles.dalCurry, 180),
  bowl("chana-masala", "Chana Masala", ["chana masala", "chole"], VEG_TAGS, profiles.dalCurry, 180),
  bowl(
    "kabuli-chana-boiled",
    "Boiled Kabuli Chana",
    [
      "kabuli chana",
      "kabuli chane",
      "safed chana",
      "white chana",
      "white chickpeas",
      "boiled chana",
      "boiled chickpeas",
      "chickpeas",
      "chickpea",
    ],
    VEG_TAGS,
    nutrition(164, 8.9, 27.4, 2.6, 7.6, 49, 2.9),
    180,
  ),
  bowl("lobia-curry", "Lobia Curry", ["lobia curry", "black eyed peas curry"], VEG_TAGS, profiles.dalCurry, 180),
  bowl("lauki-chana-dal", "Lauki Chana Dal", ["lauki chana dal"], VEG_TAGS, profiles.dalCurry, 180),
  plate("jeera-rice", "Jeera Rice", ["jeera rice"], VEG_TAGS, profiles.riceDish, 200),
  plate("veg-pulao", "Veg Pulao", ["veg pulao", "vegetable pulao"], VEG_TAGS, profiles.riceDish, 220),
  plate("veg-biryani", "Veg Biryani", ["veg biryani", "vegetable biryani"], VEG_TAGS, profiles.vegBiryani, 240),
  plate("chicken-biryani", "Chicken Biryani", ["chicken biryani"], MEAT_TAGS, profiles.chickenBiryani, 250),
  plate("mutton-biryani", "Mutton Biryani", ["mutton biryani"], MEAT_TAGS, profiles.chickenBiryani, 250),
  bowl("butter-chicken", "Butter Chicken", ["butter chicken"], MEAT_TAGS, profiles.meatCurry, 180),
  bowl("chicken-tikka-masala", "Chicken Tikka Masala", ["chicken tikka masala"], MEAT_TAGS, profiles.meatCurry, 180),
  serving("tandoori-chicken", "Tandoori Chicken", ["tandoori chicken"], MEAT_TAGS, profiles.proteinMain, 160, "1 serving"),
  serving("chicken-tikka", "Chicken Tikka", ["chicken tikka"], MEAT_TAGS, profiles.proteinMain, 150, "1 serving"),
  bowl("mutton-curry", "Mutton Curry", ["mutton curry"], MEAT_TAGS, profiles.meatCurry, 180),
  bowl("keema-matar", "Keema Matar", ["keema matar"], MEAT_TAGS, profiles.meatCurry, 180),
];

const southIndia: FoodCatalogItem[] = [
  bowl("sambar", "Sambar", ["sambar"], VEG_TAGS, profiles.dalCurry, 180),
  bowl("rasam", "Rasam", ["rasam"], VEG_TAGS, nutrition(42, 1.2, 6.2, 1.1, 0.9, 16, 0.5), 180),
  bowl("curd-rice", "Curd Rice", ["curd rice", "thayir sadam"], DAIRY_TAGS, profiles.riceDish, 200),
  plate("lemon-rice", "Lemon Rice", ["lemon rice"], VEG_TAGS, profiles.riceDish, 200),
  plate("tamarind-rice", "Tamarind Rice", ["tamarind rice"], VEG_TAGS, profiles.riceDish, 200),
  plate("coconut-rice", "Coconut Rice", ["coconut rice"], VEG_TAGS, profiles.riceDish, 200),
  plate("tomato-rice", "Tomato Rice", ["tomato rice"], VEG_TAGS, profiles.riceDish, 200),
  plate("sambar-rice", "Sambar Rice", ["sambar rice"], VEG_TAGS, profiles.riceDish, 220),
  plate("puliyodarai", "Puliyodarai", ["puliyodarai", "puliyogare"], VEG_TAGS, profiles.riceDish, 200),
  plate("bisi-bele-bath", "Bisi Bele Bath", ["bisi bele bath", "bisibelebath"], VEG_TAGS, profiles.riceDish, 220),
  bowl("ven-pongal", "Ven Pongal", ["ven pongal", "khara pongal"], VEG_TAGS, profiles.lightBreakfast, 180),
  serving("appam", "Appam", ["appam"], VEG_TAGS, profiles.southTiffin, 100, "2 appam"),
  bowl("puttu-kadala", "Puttu Kadala", ["puttu kadala", "puttu and kadala curry"], VEG_TAGS, profiles.savorySnack, 220),
  bowl("avial", "Avial", ["avial"], VEG_TAGS, profiles.vegCurry, 180),
  bowl("thoran", "Thoran", ["thoran"], VEG_TAGS, profiles.vegCurry, 160),
  bowl("olan", "Olan", ["olan"], VEG_TAGS, profiles.vegCurry, 160),
  bowl("kadala-curry", "Kadala Curry", ["kadala curry"], VEG_TAGS, profiles.dalCurry, 180),
  serving("idiyappam", "Idiyappam", ["idiyappam"], VEG_TAGS, profiles.southTiffin, 110, "2 idiyappam"),
  serving("neer-dosa", "Neer Dosa", ["neer dosa"], VEG_TAGS, profiles.southTiffin, 120, "2 dosa"),
  serving("set-dosa", "Set Dosa", ["set dosa"], VEG_TAGS, profiles.southTiffin, 130, "2 dosa"),
  serving("uttapam", "Uttapam", ["uttapam", "uthappam"], VEG_TAGS, profiles.southTiffin, 140, "1 uttapam"),
  serving("medu-vada", "Medu Vada", ["medu vada"], VEG_TAGS, profiles.savorySnack, 90, "2 vada"),
  serving("mysore-bonda", "Mysore Bonda", ["mysore bonda"], VEG_TAGS, profiles.savorySnack, 100, "3 bonda"),
  serving("pesarattu", "Pesarattu", ["pesarattu"], VEG_TAGS, profiles.southTiffin, 140, "1 pesarattu"),
  serving("rava-dosa", "Rava Dosa", ["rava dosa"], VEG_TAGS, profiles.southTiffin, 150, "1 dosa"),
  serving("adai", "Adai", ["adai"], VEG_TAGS, profiles.southTiffin, 140, "1 adai"),
  serving("kozhukattai", "Kozhukattai", ["kozhukattai"], VEG_TAGS, profiles.savorySnack, 110, "3 pieces"),
  bowl("appam-stew", "Appam Stew", ["appam stew"], DAIRY_TAGS, profiles.vegCurry, 200),
  bowl("vegetable-stew", "Vegetable Stew", ["vegetable stew", "veg stew"], VEG_TAGS, profiles.vegCurry, 180),
  bowl("kootu", "Kootu", ["kootu"], VEG_TAGS, profiles.dalCurry, 180),
  bowl("poriyal", "Poriyal", ["poriyal"], VEG_TAGS, profiles.vegCurry, 160),
  plate("hyderabadi-veg-dum-biryani", "Hyderabadi Veg Dum Biryani", ["hyderabadi veg dum biryani"], VEG_TAGS, profiles.vegBiryani, 240),
  bowl("chettinad-chicken", "Chettinad Chicken", ["chettinad chicken"], MEAT_TAGS, profiles.meatCurry, 180),
  serving("chicken-65", "Chicken 65", ["chicken 65"], MEAT_TAGS, profiles.proteinMain, 140, "1 serving"),
  bowl("pepper-chicken", "Pepper Chicken", ["pepper chicken"], MEAT_TAGS, profiles.meatCurry, 180),
  bowl("gongura-mutton", "Gongura Mutton", ["gongura mutton"], MEAT_TAGS, profiles.meatCurry, 180),
  bowl("meen-moilee", "Meen Moilee", ["meen moilee"], MEAT_TAGS, profiles.fishDish, 180),
  bowl("kerala-fish-curry", "Kerala Fish Curry", ["kerala fish curry"], MEAT_TAGS, profiles.fishDish, 180),
  bowl("prawn-masala", "Prawn Masala", ["prawn masala"], MEAT_TAGS, profiles.fishDish, 170),
  serving("ragi-dosa", "Ragi Dosa", ["ragi dosa"], VEG_TAGS, profiles.southTiffin, 150, "1 dosa"),
];

const eastNortheast: FoodCatalogItem[] = [
  plate("litti-chokha", "Litti Chokha", ["litti chokha"], VEG_TAGS, profiles.streetFood, 220),
  bowl("aloo-posto", "Aloo Posto", ["aloo posto"], VEG_TAGS, profiles.vegCurry, 180),
  bowl("shukto", "Shukto", ["shukto"], VEG_TAGS, profiles.vegCurry, 180),
  bowl("cholar-dal", "Cholar Dal", ["cholar dal"], VEG_TAGS, profiles.dalCurry, 180),
  plate("luchi-aloor-dom", "Luchi Aloor Dom", ["luchi aloor dom"], VEG_TAGS, profiles.streetFood, 220),
  bowl("kosha-mangsho", "Kosha Mangsho", ["kosha mangsho"], MEAT_TAGS, profiles.meatCurry, 180),
  bowl("doi-maach", "Doi Maach", ["doi maach"], MEAT_TAGS, profiles.eastFish, 180),
  bowl("macher-jhol", "Macher Jhol", ["macher jhol"], MEAT_TAGS, profiles.eastFish, 180),
  bowl("chingri-malai-curry", "Chingri Malai Curry", ["chingri malai curry"], MEAT_TAGS, profiles.fishDish, 170),
  plate("jhal-muri", "Jhal Muri", ["jhal muri"], VEG_TAGS, profiles.streetFood, 140),
  bowl("ghugni", "Ghugni", ["ghugni"], VEG_TAGS, profiles.dalCurry, 180),
  serving("momos", "Momos", ["momos", "veg momos"], VEG_TAGS, profiles.indoChinese, 120, "6 momos"),
  bowl("thukpa", "Thukpa", ["thukpa"], MEAT_TAGS, profiles.asianSoup, 250),
  bowl("dalma", "Dalma", ["dalma"], VEG_TAGS, profiles.dalCurry, 180),
  bowl("santula", "Santula", ["santula"], VEG_TAGS, profiles.vegCurry, 180),
  plate("pakhala-bhata", "Pakhala Bhata", ["pakhala bhata"], VEG_TAGS, profiles.riceDish, 220),
  bowl("aloo-pitika", "Aloo Pitika", ["aloo pitika"], VEG_TAGS, profiles.vegCurry, 160),
  bowl("bamboo-shoot-curry", "Bamboo Shoot Curry", ["bamboo shoot curry"], VEG_TAGS, profiles.vegCurry, 180),
  bowl("smoked-pork-bamboo-shoot", "Smoked Pork with Bamboo Shoot", ["smoked pork with bamboo shoot"], MEAT_TAGS, profiles.northeastMeat, 180),
  bowl("naga-chicken-curry", "Naga Chicken Curry", ["naga chicken curry"], MEAT_TAGS, profiles.northeastMeat, 180),
  bowl("mustard-fish", "Mustard Fish", ["mustard fish", "sorshe mach"], MEAT_TAGS, profiles.eastFish, 180),
  bowl("chicken-rezala", "Chicken Rezala", ["chicken rezala"], MEAT_TAGS, profiles.meatCurry, 180),
  bowl("muri-ghonto", "Muri Ghonto", ["muri ghonto"], MEAT_TAGS, profiles.eastFish, 180),
  bowl("mochar-ghonto", "Mochar Ghonto", ["mochar ghonto"], VEG_TAGS, profiles.vegCurry, 180),
  serving("posto-bora", "Posto Bora", ["posto bora"], VEG_TAGS, profiles.savorySnack, 90, "3 bora"),
  bowl("ilish-bhapa", "Ilish Bhapa", ["ilish bhapa"], MEAT_TAGS, profiles.eastFish, 170),
  bowl("daab-chingri", "Daab Chingri", ["daab chingri"], MEAT_TAGS, profiles.fishDish, 170),
  serving("begun-bhaja", "Begun Bhaja", ["begun bhaja"], VEG_TAGS, profiles.savorySnack, 100, "1 serving"),
  bowl("chhanar-dalna", "Chhanar Dalna", ["chhanar dalna"], DAIRY_TAGS, profiles.paneerCurry, 180),
  bowl("aloor-dom", "Aloor Dom", ["aloor dom"], VEG_TAGS, profiles.vegCurry, 180),
  serving("sattu-paratha", "Sattu Paratha", ["sattu paratha"], VEG_TAGS, profiles.stuffedBread, 120, "1 paratha"),
  bowl("fish-tenga", "Fish Tenga", ["fish tenga", "masor tenga"], MEAT_TAGS, profiles.eastFish, 180),
  bowl("eromba", "Eromba", ["eromba"], VEG_TAGS, profiles.vegCurry, 160),
  bowl("chicken-kosha", "Chicken Kosha", ["chicken kosha"], MEAT_TAGS, profiles.meatCurry, 180),
  serving("mughlai-paratha", "Mughlai Paratha", ["mughlai paratha"], MEAT_TAGS, profiles.stuffedBread, 130, "1 paratha"),
  bowl("kosha-paneer", "Kosha Paneer", ["kosha paneer"], DAIRY_TAGS, profiles.paneerCurry, 180),
  bowl("black-chana-ghugni", "Black Chana Ghugni", ["black chana ghugni"], VEG_TAGS, profiles.dalCurry, 180),
  serving("chicken-momos", "Chicken Momos", ["chicken momos"], MEAT_TAGS, profiles.indoChinese, 130, "6 momos"),
  plate("kolkata-biryani", "Kolkata Biryani", ["kolkata biryani"], MEAT_TAGS, profiles.chickenBiryani, 250),
  plate("chowmein", "Chowmein", ["chowmein"], VEG_TAGS, profiles.indoChinese, 220),
];

const internationalFoods: FoodCatalogItem[] = [
  serving("margherita-pizza", "Margherita Pizza", ["margherita pizza", "cheese pizza", "pizza"], DAIRY_TAGS, profiles.internationalPizza, 125, "1 slice"),
  serving("veggie-pizza", "Veggie Pizza", ["veggie pizza", "vegetable pizza"], VEG_TAGS, profiles.internationalPizza, 130, "1 slice"),
  serving("pepperoni-pizza", "Pepperoni Pizza", ["pepperoni pizza"], MEAT_TAGS, profiles.internationalPizza, 130, "1 slice"),
  serving("cheeseburger", "Cheeseburger", ["cheeseburger"], MEAT_TAGS, profiles.internationalBurger, 180, "1 burger"),
  serving("chicken-burger", "Chicken Burger", ["chicken burger", "burger"], MEAT_TAGS, profiles.internationalBurger, 180, "1 burger"),
  serving("french-fries", "French Fries", ["french fries", "fries"], VEG_TAGS, profiles.potatoSide, 110, "1 serving"),
  plate("white-sauce-pasta", "White Sauce Pasta", ["white sauce pasta", "alfredo pasta"], DAIRY_TAGS, profiles.richPasta, 220),
  plate("arrabbiata-pasta", "Arrabbiata Pasta", ["arrabbiata pasta", "red sauce pasta"], VEG_TAGS, profiles.internationalPasta, 220),
  plate("pesto-pasta", "Pesto Pasta", ["pesto pasta"], VEG_TAGS, profiles.richPasta, 220),
  plate("macaroni-cheese", "Macaroni and Cheese", ["macaroni and cheese", "mac and cheese"], DAIRY_TAGS, profiles.richPasta, 220),
  plate("spaghetti-bolognese", "Spaghetti Bolognese", ["spaghetti bolognese"], MEAT_TAGS, profiles.internationalPasta, 220),
  plate("lasagna", "Lasagna", ["lasagna"], MEAT_TAGS, profiles.richPasta, 220),
  plate("risotto", "Risotto", ["risotto"], VEG_TAGS, profiles.mediterraneanMain, 220),
  plate("ravioli", "Ravioli", ["ravioli"], DAIRY_TAGS, profiles.richPasta, 200),
  bowl("caesar-salad", "Caesar Salad", ["caesar salad"], DAIRY_TAGS, profiles.internationalSalad, 180),
  bowl("greek-salad", "Greek Salad", ["greek salad"], DAIRY_TAGS, profiles.internationalSalad, 180),
  serving("club-sandwich", "Club Sandwich", ["club sandwich"], MEAT_TAGS, profiles.internationalBurger, 180, "1 sandwich"),
  serving("grilled-cheese-sandwich", "Grilled Cheese Sandwich", ["grilled cheese sandwich"], DAIRY_TAGS, profiles.internationalBurger, 160, "1 sandwich"),
  serving("burrito", "Burrito", ["burrito"], MEAT_TAGS, profiles.texMex, 220, "1 burrito"),
  bowl("burrito-bowl", "Burrito Bowl", ["burrito bowl"], MEAT_TAGS, profiles.texMex, 220),
  serving("quesadilla", "Quesadilla", ["quesadilla"], DAIRY_TAGS, profiles.texMex, 180, "1 quesadilla"),
  plate("tacos", "Tacos", ["tacos", "taco"], MEAT_TAGS, profiles.texMex, 180),
  plate("nachos", "Nachos", ["nachos"], VEG_TAGS, profiles.texMex, 160),
  serving("sushi", "Sushi", ["sushi"], MEAT_TAGS, profiles.asianSoup, 120, "6 pieces"),
  bowl("ramen", "Ramen", ["ramen"], MEAT_TAGS, profiles.asianSoup, 260),
  bowl("udon-noodles", "Udon Noodles", ["udon noodles", "udon"], VEG_TAGS, profiles.asianNoodles, 220),
  plate("stir-fry-noodles", "Stir Fry Noodles", ["stir fry noodles", "noodles"], VEG_TAGS, profiles.asianNoodles, 220),
  plate("pad-thai", "Pad Thai", ["pad thai"], MEAT_TAGS, profiles.asianNoodles, 220),
  plate("fried-rice-international", "Fried Rice", ["fried rice"], VEG_TAGS, profiles.asianNoodles, 220),
  serving("dim-sum", "Dim Sum", ["dim sum"], MEAT_TAGS, profiles.asianNoodles, 140, "6 pieces"),
  serving("spring-rolls", "Spring Rolls", ["spring rolls", "spring roll"], VEG_TAGS, profiles.asianNoodles, 120, "4 rolls"),
  bowl("pho", "Pho", ["pho"], MEAT_TAGS, profiles.asianSoup, 260),
  serving("banh-mi", "Banh Mi", ["banh mi"], MEAT_TAGS, profiles.internationalBurger, 170, "1 sandwich"),
  serving("hummus-pita", "Hummus with Pita", ["hummus with pita", "hummus pita"], VEG_TAGS, profiles.middleEast, 170, "1 serving"),
  serving("falafel-wrap", "Falafel Wrap", ["falafel wrap"], VEG_TAGS, profiles.middleEast, 180, "1 wrap"),
  serving("chicken-shawarma", "Chicken Shawarma", ["chicken shawarma", "shawarma"], MEAT_TAGS, profiles.middleEast, 180, "1 wrap"),
  serving("beef-steak", "Beef Steak", ["beef steak", "steak"], MEAT_TAGS, profiles.proteinMain, 170, "1 steak"),
  serving("grilled-salmon", "Grilled Salmon", ["grilled salmon"], MEAT_TAGS, profiles.proteinMain, 170, "1 fillet"),
  plate("fish-and-chips", "Fish and Chips", ["fish and chips"], MEAT_TAGS, profiles.internationalBurger, 220),
  serving("roast-chicken", "Roast Chicken", ["roast chicken"], MEAT_TAGS, profiles.proteinMain, 170, "1 serving"),
  serving("fried-chicken", "Fried Chicken", ["fried chicken"], MEAT_TAGS, profiles.proteinMain, 160, "1 serving"),
  serving("mashed-potato", "Mashed Potato", ["mashed potato"], VEG_TAGS, profiles.potatoSide, 150, "1 serving"),
  serving("pancakes", "Pancakes", ["pancakes", "pancake"], DAIRY_TAGS, profiles.breakfastSweet, 140, "2 pancakes"),
  serving("waffles", "Waffles", ["waffles", "waffle"], DAIRY_TAGS, profiles.breakfastSweet, 140, "2 waffles"),
  serving("french-toast", "French Toast", ["french toast"], DAIRY_TAGS, profiles.breakfastSweet, 140, "2 slices"),
  serving("croissant-sandwich", "Croissant Sandwich", ["croissant sandwich"], MEAT_TAGS, profiles.internationalBurger, 160, "1 sandwich"),
  serving("omelette", "Omelette", ["omelette", "omelet"], DAIRY_TAGS, profiles.eggDish, 120, "1 omelette"),
  plate("paella", "Paella", ["paella"], MEAT_TAGS, profiles.mediterraneanMain, 220),
  plate("gnocchi", "Gnocchi", ["gnocchi"], VEG_TAGS, profiles.internationalPasta, 220),
  plate("moussaka", "Moussaka", ["moussaka"], MEAT_TAGS, profiles.mediterraneanMain, 220),
];

// Staples the generated diet plan builds meals from. Every food the planner can
// reference MUST exist here, otherwise the plan would show a portion of text the
// catalog cannot price and the meal's macros would silently under-count.
// See meal-plan-engine.test.ts, which fails if this coverage ever regresses.
const planStaples: FoodCatalogItem[] = [
  createFood({
    id: "moong-sprouts",
    name: "Moong Sprouts (mung bean sprouts)",
    aliases: ["moong sprouts", "mung sprouts", "mung bean sprouts", "sprouts", "sprouted moong"],
    tags: VEG_TAGS,
    nutritionPer100g: nutrition(30, 3, 6, 0.2, 1.8, 13, 0.9),
    portionLabel: "1 bowl",
    portionUnit: "bowl",
    portionGrams: 100,
    portionAliases: ["cup", "serving"],
  }),
  createFood({
    id: "roasted-chana",
    name: "Roasted Chana (roasted chickpeas)",
    aliases: ["roasted chana", "roasted chickpeas", "roasted gram", "bhuna chana", "roasted bengal gram"],
    tags: VEG_TAGS,
    nutritionPer100g: nutrition(364, 22, 51, 6, 18, 58, 4.9),
    portionLabel: "1 handful",
    portionUnit: "serving",
    portionGrams: 30,
  }),
  createFood({
    id: "tofu",
    name: "Tofu",
    aliases: ["tofu", "bean curd", "soy paneer"],
    tags: VEG_TAGS,
    nutritionPer100g: nutrition(76, 8.1, 1.9, 4.8, 0.3, 350, 5.4),
    portionLabel: "1 serving",
    portionUnit: "serving",
    portionGrams: 100,
  }),
  createFood({
    id: "soy-chunks",
    name: "Soy Chunks",
    aliases: ["soy chunks", "soya chunks", "nutrela", "meal maker"],
    tags: VEG_TAGS,
    nutritionPer100g: nutrition(345, 52, 33, 0.5, 13, 350, 20),
    portionLabel: "1 serving",
    portionUnit: "serving",
    portionGrams: 30,
  }),
  createFood({
    id: "besan",
    name: "Besan (chickpea flour)",
    aliases: ["besan", "gram flour", "chickpea flour"],
    tags: VEG_TAGS,
    nutritionPer100g: nutrition(387, 22, 58, 6.7, 11, 45, 4.9),
    portionLabel: "1 serving",
    portionUnit: "serving",
    portionGrams: 50,
  }),
  createFood({
    id: "dates",
    name: "Dates",
    aliases: ["dates", "date", "khajur"],
    tags: VEG_TAGS,
    nutritionPer100g: nutrition(282, 2.5, 75, 0.4, 8, 39, 1),
    portionLabel: "1 date",
    portionUnit: "date",
    portionGrams: 8,
  }),
  createFood({
    id: "mixed-seeds",
    name: "Mixed Seeds",
    aliases: ["mixed seeds", "seeds", "pumpkin seeds", "sunflower seeds", "flax seeds"],
    tags: VEG_TAGS,
    nutritionPer100g: nutrition(560, 20, 20, 45, 9, 78, 5.3),
    portionLabel: "1 tbsp",
    portionUnit: "tablespoon",
    portionGrams: 10,
  }),
  createFood({
    id: "mixed-nuts",
    name: "Mixed Nuts",
    aliases: ["mixed nuts", "nuts", "almonds", "walnuts", "cashews"],
    tags: VEG_TAGS,
    nutritionPer100g: nutrition(607, 20, 21, 54, 8, 110, 3.7),
    portionLabel: "1 handful",
    portionUnit: "serving",
    portionGrams: 15,
  }),
  createFood({
    id: "bread-toast",
    name: "Bread Toast",
    aliases: ["toast", "bread slice", "brown bread", "whole wheat bread", "bread"],
    tags: VEG_TAGS,
    nutritionPer100g: nutrition(265, 9, 49, 3.2, 6, 149, 3.6),
    portionLabel: "1 slice",
    portionUnit: "slice",
    portionGrams: 28,
  }),
  createFood({
    id: "mixed-veg-sabzi",
    name: "Mixed Veg Sabji (spiced vegetable curry)",
    aliases: ["sabji", "sabzi", "mixed veg sabji", "mixed veg sabzi", "vegetable sabji", "vegetable sabzi", "spiced vegetable curry", "veggies", "mixed vegetables"],
    tags: VEG_TAGS,
    nutritionPer100g: nutrition(90, 2.5, 10, 4.5, 3.2, 40, 1.3),
    portionLabel: "1 bowl",
    portionUnit: "bowl",
    portionGrams: 150,
    portionAliases: ["cup", "serving"],
  }),
  createFood({
    id: "moong-khichdi",
    name: "Moong Khichdi (mung bean & rice porridge)",
    aliases: ["khichdi", "moong khichdi", "dal khichdi", "mung bean and rice porridge"],
    tags: VEG_TAGS,
    nutritionPer100g: nutrition(120, 4.5, 20, 2.5, 2.4, 22, 1.2),
    portionLabel: "1 bowl",
    portionUnit: "bowl",
    portionGrams: 200,
    portionAliases: ["cup", "serving"],
  }),
  createFood({
    id: "green-salad",
    name: "Green Salad",
    aliases: ["green salad", "salad", "onion-tomato salad", "kachumber"],
    tags: VEG_TAGS,
    nutritionPer100g: nutrition(28, 1.2, 5.5, 0.3, 1.9, 28, 0.8),
    portionLabel: "1 bowl",
    portionUnit: "bowl",
    portionGrams: 100,
    portionAliases: ["cup", "serving"],
  }),
  createFood({
    id: "tomato",
    name: "Tomato",
    aliases: ["tomato", "tomatoes"],
    tags: VEG_TAGS,
    nutritionPer100g: nutrition(18, 0.9, 3.9, 0.2, 1.2, 10, 0.3),
    portionLabel: "1 tomato",
    portionUnit: "serving",
    portionGrams: 100,
  }),
  createFood({
    id: "lemon",
    name: "Lemon",
    aliases: ["lemon", "nimbu", "lime"],
    tags: VEG_TAGS,
    nutritionPer100g: nutrition(29, 1.1, 9.3, 0.3, 2.8, 26, 0.6),
    portionLabel: "1 lemon",
    portionUnit: "serving",
    portionGrams: 60,
  }),
  createFood({
    id: "soy-milk",
    name: "Soy Milk",
    aliases: ["soy milk", "soya milk"],
    tags: VEG_TAGS,
    nutritionPer100g: nutrition(43, 3.3, 3.6, 1.8, 0.5, 123, 0.4, 0.5),
    portionLabel: "1 glass",
    portionUnit: "milliliter",
    portionGrams: 250,
    portionAliases: ["glass", "cup"],
  }),
  createFood({
    id: "grilled-chicken",
    name: "Grilled Chicken",
    aliases: ["grilled chicken", "chicken breast", "chicken"],
    tags: MEAT_TAGS,
    nutritionPer100g: nutrition(165, 31, 0, 3.6, 0, 15, 1, 0.3),
    portionLabel: "1 serving",
    portionUnit: "serving",
    portionGrams: 100,
  }),
  createFood({
    id: "grilled-fish",
    name: "Grilled Fish",
    aliases: ["grilled fish", "fish fillet", "fish"],
    tags: MEAT_TAGS,
    nutritionPer100g: nutrition(146, 22, 0, 6.3, 0, 20, 0.5, 1.5),
    portionLabel: "1 fillet",
    portionUnit: "serving",
    portionGrams: 120,
  }),
  createFood({
    id: "mixed-fruit",
    name: "Mixed Fruit",
    aliases: ["mixed fruit", "fruit", "seasonal fruit", "fruit bowl"],
    tags: VEG_TAGS,
    nutritionPer100g: nutrition(60, 0.8, 15, 0.2, 2.2, 16, 0.4),
    portionLabel: "1 serving",
    portionUnit: "serving",
    portionGrams: 120,
  }),
];

// ─────────────────────────────────────────────────────────────────────────
// Batch 1: Indian coverage expansion -- dals, saag, sabzi, chaat, breads,
// sweets, beverages, namkeen, and a handful of regional/Mughlai additions.
// Per-100 g values are IFCT 2017-aligned (ICMR-NIN), cross-checked against
// Nutritionix. Portion grams follow NIN "Dietary Guidelines for Indians"
// household measures. Each entry is a dish, not a raw ingredient, so the
// per-100 g values are for the cooked composed dish.
// ─────────────────────────────────────────────────────────────────────────

const extraDals: FoodCatalogItem[] = [
  bowl("dal-tadka", "Dal Tadka", ["dal tadka", "arhar dal tadka", "toor dal tadka"], VEG_TAGS, profiles.dalCurry, 180),
  bowl("dal-fry", "Dal Fry", ["dal fry", "fried dal"], VEG_TAGS, profiles.dalCurry, 180),
  bowl("moong-dal", "Moong Dal", ["moong dal", "yellow dal", "yellow moong dal"], VEG_TAGS, profiles.dalCurry, 180),
  bowl("toor-dal", "Toor Dal", ["toor dal", "arhar dal", "tuvar dal"], VEG_TAGS, profiles.dalCurry, 180),
  bowl("chana-dal-cooked", "Chana Dal", ["chana dal", "split chickpea dal"], VEG_TAGS, nutrition(135, 7, 20, 2.5, 5, 40, 2.2), 180),
  bowl("masoor-dal", "Masoor Dal", ["masoor dal", "red lentil dal"], VEG_TAGS, profiles.dalCurry, 180),
  bowl("urad-dal", "Urad Dal", ["urad dal", "kali dal", "whole urad dal", "black dal"], VEG_TAGS, nutrition(130, 7, 18, 3, 5.5, 44, 2.4), 180),
  bowl("panchmel-dal", "Panchmel Dal", ["panchmel dal", "panchratna dal", "5 dal"], VEG_TAGS, nutrition(130, 6.8, 18, 3, 5, 42, 2.2), 180),
  bowl("dal-palak", "Dal Palak", ["dal palak", "spinach dal"], VEG_TAGS, nutrition(108, 5.8, 13, 3, 4.4, 60, 2.4), 180),
  bowl("dal-khichdi", "Dal Khichdi", ["dal khichdi", "khichdi"], VEG_TAGS, profiles.riceDish, 220),
];

const saagAndSabzi: FoodCatalogItem[] = [
  // Saag family -- greens braised with a bit of oil/ghee and onion-tomato.
  bowl("palak-sabzi", "Palak Sabzi", ["palak sabzi", "palak curry", "spinach sabzi", "cooked spinach"], VEG_TAGS, profiles.lightVegCurry, 180),
  bowl("methi-sabzi", "Methi Sabzi", ["methi sabzi", "methi ki sabzi", "fenugreek sabzi"], VEG_TAGS, profiles.lightVegCurry, 180),
  bowl("bathua-saag", "Bathua Saag", ["bathua saag", "bathua"], VEG_TAGS, profiles.lightVegCurry, 180),
  bowl("haak-saag", "Haak Saag", ["haak saag", "haak", "kashmiri haak"], VEG_TAGS, profiles.lightVegCurry, 180),
  bowl("mixed-saag", "Mixed Saag", ["mixed saag", "saag", "mix saag"], VEG_TAGS, profiles.lightVegCurry, 180),
  // Common sabzi family not already in catalog.
  bowl("aloo-matar", "Aloo Matar", ["aloo matar", "aloo mutter", "potato peas curry"], VEG_TAGS, nutrition(110, 3, 15, 4, 3, 24, 1), 180),
  bowl("aloo-methi", "Aloo Methi", ["aloo methi", "aloo methi sabzi"], VEG_TAGS, nutrition(120, 3, 13, 6, 3.5, 36, 1.4), 180),
  bowl("aloo-baingan", "Aloo Baingan", ["aloo baingan", "aloo baingan sabzi"], VEG_TAGS, nutrition(100, 2.4, 12, 4.8, 3, 22, 0.9), 180),
  bowl("karela-sabzi", "Karela Sabzi", ["karela sabzi", "bitter gourd sabzi", "karela bhaji"], VEG_TAGS, profiles.lightVegCurry, 180),
  bowl("lauki-sabzi", "Lauki Sabzi", ["lauki sabzi", "doodhi sabzi", "bottle gourd sabzi"], VEG_TAGS, profiles.lightVegCurry, 180),
  bowl("kaddu-sabzi", "Kaddu Sabzi", ["kaddu sabzi", "pumpkin sabzi"], VEG_TAGS, nutrition(95, 1.8, 12, 4, 2.6, 24, 0.7), 180),
  bowl("gobi-masala", "Gobi Masala", ["gobi masala", "cauliflower masala"], VEG_TAGS, profiles.vegCurry, 180),
  bowl("cabbage-sabzi", "Cabbage Sabzi", ["cabbage sabzi", "patta gobi sabzi"], VEG_TAGS, profiles.lightVegCurry, 180),
  bowl("tori-sabzi", "Tori Sabzi", ["tori sabzi", "turai sabzi", "ridge gourd sabzi"], VEG_TAGS, profiles.lightVegCurry, 180),
  bowl("tinda-masala", "Tinda Masala", ["tinda masala", "tinda sabzi"], VEG_TAGS, profiles.lightVegCurry, 180),
];

const extraRice: FoodCatalogItem[] = [
  bowl("moong-khichdi", "Moong Dal Khichdi", ["moong khichdi", "moong dal khichdi"], VEG_TAGS, nutrition(135, 5.5, 22, 2.5, 2.4, 20, 1.2), 220),
  bowl("ghee-rice", "Ghee Rice", ["ghee rice", "nei choru"], VEG_TAGS, nutrition(190, 4, 28, 7, 1.2, 14, 1), 180),
  bowl("mint-rice", "Mint Rice", ["mint rice", "pudina rice", "pudina pulao"], VEG_TAGS, profiles.riceDish, 180),
  bowl("tahri", "Tahri", ["tahri", "tehri", "awadhi tahri"], VEG_TAGS, profiles.vegBiryani, 220),
  bowl("zarda", "Zarda", ["zarda", "meethe chawal", "sweet rice"], VEG_TAGS, nutrition(275, 3.5, 48, 8, 1, 30, 0.8), 150),
];

const extraBreads: FoodCatalogItem[] = [
  serving("bhatura", "Bhatura", ["bhatura", "bhature", "bhaturey"], VEG_TAGS, profiles.friedBread, 65, "1 bhatura"),
  serving("puri", "Puri", ["puri", "poori"], VEG_TAGS, profiles.friedBread, 25, "2 puri"),
  serving("luchi", "Luchi", ["luchi", "bengali luchi"], VEG_TAGS, profiles.friedBread, 25, "2 luchi"),
  serving("plain-naan", "Plain Naan", ["plain naan", "naan bread", "butter naan"], DAIRY_TAGS, nutrition(310, 9, 50, 7, 2, 24, 1.8), 90, "1 naan"),
];

const extraChaat: FoodCatalogItem[] = [
  serving("aloo-tikki", "Aloo Tikki", ["aloo tikki", "potato tikki"], VEG_TAGS, profiles.streetFood, 90, "2 tikki"),
  bowl("dahi-vada", "Dahi Vada", ["dahi vada", "dahi bhalla"], DAIRY_TAGS, nutrition(165, 7, 18, 7, 1.8, 90, 1.1, 0.3), 150),
  plate("dahi-puri", "Dahi Puri", ["dahi puri"], DAIRY_TAGS, profiles.streetFood, 160),
  plate("papdi-chaat", "Papdi Chaat", ["papdi chaat"], DAIRY_TAGS, profiles.streetFood, 160),
  serving("mumbai-sandwich", "Mumbai Sandwich", ["mumbai sandwich", "bombay sandwich", "veg grilled sandwich"], VEG_TAGS, nutrition(235, 7, 32, 9, 3, 55, 1.4), 180, "1 sandwich"),
  serving("samosa", "Samosa", ["samosa", "aloo samosa"], VEG_TAGS, nutrition(290, 5.5, 32, 15, 2.2, 22, 1.4), 60, "1 samosa"),
];

const extraSouth: FoodCatalogItem[] = [
  serving("masala-dosa", "Masala Dosa", ["masala dosa"], VEG_TAGS, nutrition(170, 4.4, 28, 4.8, 2, 18, 1.1), 180, "1 dosa"),
  bowl("sakkarai-pongal", "Sakkarai Pongal", ["sakkarai pongal", "sweet pongal", "chakkara pongal"], VEG_TAGS, nutrition(245, 4.5, 40, 7.5, 1.3, 36, 1.1), 150),
  bowl("kaara-kuzhambu", "Kaara Kuzhambu", ["kaara kuzhambu", "kara kuzhambu"], VEG_TAGS, profiles.vegCurry, 180),
  plate("idli-sambar", "Idli Sambar", ["idli sambar", "idli with sambar"], VEG_TAGS, nutrition(135, 5, 23, 2.5, 2.5, 22, 1.4), 260),
];

const extraNorth: FoodCatalogItem[] = [
  bowl("rogan-josh", "Rogan Josh", ["rogan josh", "roganjosh", "kashmiri lamb curry"], MEAT_TAGS, profiles.meatCurry, 180),
  bowl("nihari", "Nihari", ["nihari", "mutton nihari", "beef nihari"], MEAT_TAGS, nutrition(205, 15, 7, 13, 1, 24, 1.8, 0.5), 200),
  serving("paneer-tikka", "Paneer Tikka", ["paneer tikka"], DAIRY_TAGS, nutrition(220, 14, 6, 15, 1.4, 215, 1.1, 0.8), 140, "1 serving"),
  bowl("laal-maas", "Laal Maas", ["laal maas", "lal maas", "rajasthani laal maas"], MEAT_TAGS, nutrition(210, 17, 5, 14, 1.2, 25, 2, 0.5), 180),
  serving("tandoori-fish", "Tandoori Fish", ["tandoori fish", "tandoori machli"], MEAT_TAGS, nutrition(165, 22, 2, 7.5, 0.4, 32, 0.7, 1.4), 140, "1 serving"),
  bowl("dal-bukhara", "Dal Bukhara", ["dal bukhara"], DAIRY_TAGS, nutrition(165, 6.5, 18, 7.5, 5, 60, 2.6), 180),
  bowl("chicken-korma", "Chicken Korma", ["chicken korma"], MEAT_TAGS, nutrition(205, 14, 7, 13, 1.2, 55, 1.7, 0.4), 180),
  bowl("veg-korma", "Veg Korma", ["veg korma", "vegetable korma", "navratan korma"], DAIRY_TAGS, nutrition(175, 5, 15, 10, 2.8, 70, 1.4, 0.2), 180),
  bowl("egg-curry", "Egg Curry", ["egg curry", "anda curry"], MEAT_TAGS, nutrition(160, 10, 6, 10, 1.4, 58, 1.6, 0.9), 180),
];

const indianSweets: FoodCatalogItem[] = [
  serving("gulab-jamun", "Gulab Jamun", ["gulab jamun"], DAIRY_TAGS, profiles.sweetFried, 60, "2 pieces"),
  serving("jalebi", "Jalebi", ["jalebi", "jilebi"], VEG_TAGS, profiles.sweetFried, 60, "2 pieces"),
  serving("besan-laddu", "Besan Laddu", ["besan laddu", "besan ladoo"], VEG_TAGS, profiles.sweetDry, 40, "1 laddu"),
  serving("motichoor-laddu", "Motichoor Laddu", ["motichoor laddu", "motichur ladoo"], VEG_TAGS, profiles.sweetDry, 40, "1 laddu"),
  serving("boondi-laddu", "Boondi Laddu", ["boondi laddu", "boondi ladoo"], VEG_TAGS, profiles.sweetDry, 40, "1 laddu"),
  serving("kaju-katli", "Kaju Katli", ["kaju katli", "kaju barfi"], VEG_TAGS, profiles.sweetDry, 45, "3 pieces"),
  serving("barfi-plain", "Barfi", ["barfi", "burfi", "milk barfi"], DAIRY_TAGS, profiles.sweetDry, 60, "2 pieces"),
  serving("badam-barfi", "Badam Barfi", ["badam barfi"], DAIRY_TAGS, nutrition(480, 12, 50, 26, 3, 100, 2), 40, "2 pieces"),
  serving("kalakand", "Kalakand", ["kalakand"], DAIRY_TAGS, nutrition(360, 10, 46, 15, 0.4, 200, 0.5, 0.4), 50, "1 piece"),
  bowl("kheer", "Kheer", ["kheer", "rice kheer"], DAIRY_TAGS, profiles.sweetMilk, 150),
  bowl("phirni", "Phirni", ["phirni"], DAIRY_TAGS, profiles.sweetMilk, 150),
  bowl("rabri", "Rabri", ["rabri", "rabdi"], DAIRY_TAGS, nutrition(210, 7, 24, 9, 0, 240, 0.3, 0.5), 100),
  bowl("rava-halwa", "Rava Halwa", ["rava halwa", "sooji halwa", "suji halwa"], VEG_TAGS, profiles.sweetHalwa, 120),
  bowl("gajar-halwa", "Gajar Halwa", ["gajar halwa", "carrot halwa", "gajar ka halwa"], DAIRY_TAGS, nutrition(235, 4, 32, 10, 2.2, 95, 0.9, 0.3), 120),
  bowl("moong-dal-halwa", "Moong Dal Halwa", ["moong dal halwa"], DAIRY_TAGS, nutrition(460, 9, 50, 24, 2, 80, 2.2, 0.3), 100),
  serving("kulfi", "Kulfi", ["kulfi"], DAIRY_TAGS, nutrition(215, 5, 25, 10, 0.1, 160, 0.2, 0.4), 70, "1 kulfi"),
  serving("mysore-pak", "Mysore Pak", ["mysore pak"], VEG_TAGS, nutrition(500, 6, 50, 32, 1.4, 20, 1.2), 60, "2 pieces"),
  serving("soan-papdi", "Soan Papdi", ["soan papdi", "son papdi"], VEG_TAGS, nutrition(470, 7, 60, 22, 1, 30, 1.5), 50, "2 pieces"),
];

const bengaliSweets: FoodCatalogItem[] = [
  bowl("mishti-doi", "Mishti Doi", ["mishti doi", "mithi dahi", "sweet curd"], DAIRY_TAGS, nutrition(190, 5, 32, 4, 0, 160, 0.2, 0.4), 100),
  serving("rasgulla", "Rasgulla", ["rasgulla", "roshogolla"], DAIRY_TAGS, profiles.sweetSoft, 80, "2 pieces"),
  serving("sondesh", "Sondesh", ["sondesh", "sandesh"], DAIRY_TAGS, nutrition(260, 10, 35, 9, 0, 140, 0.4, 0.3), 60, "2 pieces"),
  serving("rasmalai", "Rasmalai", ["rasmalai", "ras malai"], DAIRY_TAGS, nutrition(240, 8, 30, 10, 0, 180, 0.4, 0.4), 120, "2 pieces"),
];

const beverages: FoodCatalogItem[] = [
  createFood({
    id: "lassi-sweet",
    name: "Sweet Lassi",
    aliases: ["sweet lassi", "lassi", "meethi lassi"],
    tags: DAIRY_TAGS,
    nutritionPer100g: profiles.lassiSweet,
    portionLabel: "1 glass",
    portionUnit: "milliliter",
    portionGrams: 250,
    portionAliases: ["glass", "cup"],
  }),
  createFood({
    id: "lassi-salted",
    name: "Salted Lassi",
    aliases: ["salted lassi", "namkeen lassi"],
    tags: DAIRY_TAGS,
    nutritionPer100g: profiles.lassiSalted,
    portionLabel: "1 glass",
    portionUnit: "milliliter",
    portionGrams: 250,
    portionAliases: ["glass", "cup"],
  }),
  createFood({
    id: "mango-lassi",
    name: "Mango Lassi",
    aliases: ["mango lassi"],
    tags: DAIRY_TAGS,
    nutritionPer100g: nutrition(115, 2.6, 20, 2.8, 0.4, 100, 0.2, 0.3),
    portionLabel: "1 glass",
    portionUnit: "milliliter",
    portionGrams: 250,
    portionAliases: ["glass", "cup"],
  }),
  createFood({
    id: "chaas",
    name: "Chaas",
    aliases: ["chaas", "chach", "buttermilk"],
    tags: DAIRY_TAGS,
    nutritionPer100g: nutrition(30, 1.6, 2.8, 1.1, 0.1, 100, 0.1, 0.3),
    portionLabel: "1 glass",
    portionUnit: "milliliter",
    portionGrams: 200,
    portionAliases: ["glass", "cup"],
  }),
  createFood({
    id: "badam-milk",
    name: "Badam Milk",
    aliases: ["badam milk", "almond milk shake", "badam doodh"],
    tags: DAIRY_TAGS,
    nutritionPer100g: nutrition(140, 5.5, 15, 6, 0.6, 180, 0.3, 0.5),
    portionLabel: "1 glass",
    portionUnit: "milliliter",
    portionGrams: 200,
    portionAliases: ["glass", "cup"],
  }),
  createFood({
    id: "masala-chai",
    name: "Masala Chai",
    aliases: ["masala chai", "chai", "milk tea", "tea"],
    tags: DAIRY_TAGS,
    nutritionPer100g: profiles.chaiCoffeeMilky,
    portionLabel: "1 cup",
    portionUnit: "milliliter",
    portionGrams: 150,
    portionAliases: ["cup", "glass"],
  }),
  createFood({
    id: "filter-coffee",
    name: "Filter Coffee",
    aliases: ["filter coffee", "south indian coffee", "degree coffee", "coffee"],
    tags: DAIRY_TAGS,
    nutritionPer100g: profiles.chaiCoffeeMilky,
    portionLabel: "1 cup",
    portionUnit: "milliliter",
    portionGrams: 150,
    portionAliases: ["cup", "glass"],
  }),
  createFood({
    id: "nimbu-paani",
    name: "Nimbu Paani",
    aliases: ["nimbu paani", "lemonade", "nimbu pani", "shikanji"],
    tags: VEG_TAGS,
    nutritionPer100g: profiles.coolingDrink,
    portionLabel: "1 glass",
    portionUnit: "milliliter",
    portionGrams: 250,
    portionAliases: ["glass", "cup"],
  }),
  createFood({
    id: "thandai",
    name: "Thandai",
    aliases: ["thandai"],
    tags: DAIRY_TAGS,
    nutritionPer100g: nutrition(130, 3.5, 18, 4.8, 0.6, 95, 0.4, 0.3),
    portionLabel: "1 glass",
    portionUnit: "milliliter",
    portionGrams: 200,
    portionAliases: ["glass", "cup"],
  }),
  createFood({
    id: "jaljeera",
    name: "Jaljeera",
    aliases: ["jaljeera", "jal jeera"],
    tags: VEG_TAGS,
    nutritionPer100g: nutrition(15, 0.3, 3.5, 0, 0.3, 10, 0.3),
    portionLabel: "1 glass",
    portionUnit: "milliliter",
    portionGrams: 150,
    portionAliases: ["glass", "cup"],
  }),
];

const namkeen: FoodCatalogItem[] = [
  serving("chivda", "Chivda", ["chivda", "poha chivda", "farsan"], VEG_TAGS, profiles.friedSnack, 30, "1 small bowl"),
  serving("sev", "Sev", ["sev", "sev namkeen"], VEG_TAGS, profiles.richFriedSnack, 20, "1 small bowl"),
  serving("bhujia", "Bhujia", ["bhujia", "bikaneri bhujia", "aloo bhujia"], VEG_TAGS, profiles.richFriedSnack, 30, "1 small bowl"),
  serving("murukku", "Murukku", ["murukku", "chakli"], VEG_TAGS, profiles.friedSnack, 30, "2 pieces"),
  serving("mathri", "Mathri", ["mathri", "mathari"], VEG_TAGS, profiles.friedSnack, 30, "2 pieces"),
  serving("mixture-namkeen", "Mixture", ["mixture", "farsan mixture", "namkeen mixture"], VEG_TAGS, profiles.friedSnack, 30, "1 small bowl"),
];

const extraBreakfastAndEgg: FoodCatalogItem[] = [
  serving("bread-omelette", "Bread Omelette", ["bread omelette", "omelette with bread"], MEAT_TAGS, nutrition(225, 11, 20, 11, 1.4, 70, 1.7, 0.6), 160, "1 serving"),
  bowl("egg-bhurji", "Egg Bhurji", ["egg bhurji", "anda bhurji"], MEAT_TAGS, nutrition(175, 12, 4, 12, 0.8, 60, 1.6, 0.9), 150),
  bowl("paneer-bhurji", "Paneer Bhurji", ["paneer bhurji"], DAIRY_TAGS, nutrition(205, 13, 5, 15, 1.2, 240, 1.1, 0.5), 150),
  serving("moong-dal-chilla", "Moong Dal Chilla", ["moong dal chilla", "moong chilla", "pesarattu chilla"], VEG_TAGS, nutrition(145, 7, 20, 3.5, 3, 24, 1.8), 100, "2 chilla"),
  serving("dal-vada", "Dal Vada", ["dal vada", "masala vada", "paruppu vadai"], VEG_TAGS, nutrition(255, 8.5, 28, 11, 3.5, 36, 2.1), 70, "2 vada"),
  serving("aloo-sandwich", "Aloo Sandwich", ["aloo sandwich", "potato sandwich"], VEG_TAGS, nutrition(220, 6, 32, 7, 2.4, 50, 1.3), 180, "1 sandwich"),
];

export const supplementalFoodCatalog: FoodCatalogItem[] = [
  ...planStaples,
  ...fruits,
  ...westIndia,
  ...northIndia,
  ...southIndia,
  ...eastNortheast,
  ...internationalFoods,
  ...extraDals,
  ...saagAndSabzi,
  ...extraRice,
  ...extraBreads,
  ...extraChaat,
  ...extraSouth,
  ...extraNorth,
  ...indianSweets,
  ...bengaliSweets,
  ...beverages,
  ...namkeen,
  ...extraBreakfastAndEgg,
];
