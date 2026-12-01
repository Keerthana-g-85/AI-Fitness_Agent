export interface NutrientValues {
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
}

export interface FoodUnit {
  unit: string;
  label: string;
  gramsPerUnit: number;
}

export interface FoodCatalogItem {
  id: string;
  name: string;
  aliases: string[];
  category: string;
  preparation: string;
  per100g: NutrientValues;
  units: FoodUnit[];
  source: string;
  isEstimated: boolean;
  notes: string | null;
}

const SOURCE = "USDA/standard food composition reference values";
const NOTE = "Reference values per 100 g. Check product packaging for brand-specific accuracy.";

const g: FoodUnit = { unit: "g", label: "grams", gramsPerUnit: 1 };
const ml = (density: number): FoodUnit => ({
  unit: "ml",
  label: "milliliters",
  gramsPerUnit: density,
});
const piece = (gramsPerUnit: number): FoodUnit => ({
  unit: "piece",
  label: "pieces",
  gramsPerUnit,
});
const cup = (gramsPerUnit: number): FoodUnit => ({
  unit: "cup",
  label: "cups",
  gramsPerUnit,
});
const tbsp = (gramsPerUnit: number): FoodUnit => ({
  unit: "tbsp",
  label: "tablespoons",
  gramsPerUnit,
});
const tsp = (gramsPerUnit: number): FoodUnit => ({
  unit: "tsp",
  label: "teaspoons",
  gramsPerUnit,
});
const slice = (gramsPerUnit: number): FoodUnit => ({
  unit: "slice",
  label: "slices",
  gramsPerUnit,
});
const clove = (gramsPerUnit: number): FoodUnit => ({
  unit: "clove",
  label: "cloves",
  gramsPerUnit,
});
const scoop = (gramsPerUnit: number): FoodUnit => ({
  unit: "scoop",
  label: "scoops",
  gramsPerUnit,
});

interface CatalogInput {
  id: string;
  name: string;
  aliases?: string[];
  category: string;
  preparation: string;
  per100g: NutrientValues;
  units: FoodUnit[];
  notes?: string | null;
}

const item = (input: CatalogInput): FoodCatalogItem => ({
  id: input.id,
  name: input.name,
  aliases: input.aliases ?? [],
  category: input.category,
  preparation: input.preparation,
  per100g: input.per100g,
  units: input.units,
  source: SOURCE,
  isEstimated: false,
  notes: input.notes ?? NOTE,
});

export const foodCatalog: FoodCatalogItem[] = [
  item({
    id: "oats-dry",
    name: "Oats (rolled, dry)",
    aliases: ["oats", "oatmeal dry", "rolled oats"],
    category: "Grains",
    preparation: "Dry / uncooked",
    per100g: { calories: 389, proteinG: 16.9, carbsG: 66.3, fatG: 6.9, fiberG: 10.6 },
    units: [g, cup(80)],
  }),
  item({
    id: "oats-cooked",
    name: "Oats (cooked with water)",
    aliases: ["cooked oats", "porridge", "oatmeal"],
    category: "Grains",
    preparation: "Cooked",
    per100g: { calories: 71, proteinG: 2.5, carbsG: 12, fatG: 1.5, fiberG: 1.7 },
    units: [g, cup(234)],
  }),
  item({
    id: "egg-boiled",
    name: "Egg (whole, boiled)",
    aliases: ["egg", "eggs", "boiled egg", "hard boiled egg"],
    category: "Protein",
    preparation: "Boiled",
    per100g: { calories: 155, proteinG: 12.6, carbsG: 1.1, fatG: 10.6, fiberG: 0 },
    units: [g, piece(50)],
  }),
  item({
    id: "egg-fried",
    name: "Egg (whole, fried)",
    aliases: ["fried egg"],
    category: "Protein",
    preparation: "Fried",
    per100g: { calories: 196, proteinG: 13.6, carbsG: 0.8, fatG: 14.8, fiberG: 0 },
    units: [g, piece(46)],
  }),
  item({
    id: "egg-scrambled",
    name: "Egg (whole, scrambled)",
    aliases: ["scrambled egg", "scrambled eggs"],
    category: "Protein",
    preparation: "Scrambled",
    per100g: { calories: 149, proteinG: 10, carbsG: 1.6, fatG: 11, fiberG: 0 },
    units: [g, piece(61)],
  }),
  item({
    id: "chicken-breast-raw",
    name: "Chicken breast (raw, skinless)",
    aliases: ["chicken breast", "raw chicken breast"],
    category: "Protein",
    preparation: "Raw",
    per100g: { calories: 120, proteinG: 22.5, carbsG: 0, fatG: 2.6, fiberG: 0 },
    units: [g, piece(174)],
  }),
  item({
    id: "chicken-breast-cooked",
    name: "Chicken breast (cooked, skinless)",
    aliases: ["cooked chicken breast", "grilled chicken breast"],
    category: "Protein",
    preparation: "Cooked",
    per100g: { calories: 165, proteinG: 31, carbsG: 0, fatG: 3.6, fiberG: 0 },
    units: [g, piece(150)],
  }),
  item({
    id: "chicken-thigh-cooked",
    name: "Chicken thigh (cooked, skinless)",
    aliases: ["cooked chicken thigh"],
    category: "Protein",
    preparation: "Cooked",
    per100g: { calories: 209, proteinG: 26, carbsG: 0, fatG: 10.9, fiberG: 0 },
    units: [g, piece(110)],
  }),
  item({
    id: "salmon-raw",
    name: "Salmon (raw)",
    aliases: ["raw salmon"],
    category: "Protein",
    preparation: "Raw",
    per100g: { calories: 142, proteinG: 19.8, carbsG: 0, fatG: 6.3, fiberG: 0 },
    units: [g, piece(170)],
  }),
  item({
    id: "salmon-cooked",
    name: "Salmon (cooked)",
    aliases: ["cooked salmon", "grilled salmon"],
    category: "Protein",
    preparation: "Cooked",
    per100g: { calories: 206, proteinG: 22.1, carbsG: 0, fatG: 12.4, fiberG: 0 },
    units: [g, piece(154)],
  }),
  item({
    id: "tuna-canned-water",
    name: "Tuna (canned in water, drained)",
    aliases: ["tuna", "canned tuna"],
    category: "Protein",
    preparation: "Canned",
    per100g: { calories: 116, proteinG: 25.5, carbsG: 0, fatG: 0.8, fiberG: 0 },
    units: [g, cup(154)],
  }),
  item({
    id: "shrimp-cooked",
    name: "Shrimp (cooked)",
    aliases: ["shrimp", "prawns", "prawn"],
    category: "Protein",
    preparation: "Cooked",
    per100g: { calories: 99, proteinG: 24, carbsG: 0.2, fatG: 0.3, fiberG: 0 },
    units: [g, piece(6)],
  }),
  item({
    id: "beef-ground-cooked",
    name: "Beef (ground, cooked)",
    aliases: ["ground beef", "minced beef"],
    category: "Protein",
    preparation: "Cooked",
    per100g: { calories: 250, proteinG: 26, carbsG: 0, fatG: 15, fiberG: 0 },
    units: [g],
  }),
  item({
    id: "cod-cooked",
    name: "Cod (cooked)",
    aliases: ["cod", "white fish"],
    category: "Protein",
    preparation: "Cooked",
    per100g: { calories: 105, proteinG: 22.8, carbsG: 0, fatG: 0.9, fiberG: 0 },
    units: [g],
  }),
  item({
    id: "tofu-firm",
    name: "Tofu (firm)",
    aliases: ["tofu", "bean curd"],
    category: "Protein",
    preparation: "Firm / raw",
    per100g: { calories: 144, proteinG: 17.3, carbsG: 2.8, fatG: 8.7, fiberG: 2.3 },
    units: [g, piece(85)],
  }),
  item({
    id: "tempeh",
    name: "Tempeh",
    aliases: ["fermented soybean cake"],
    category: "Protein",
    preparation: "Cooked",
    per100g: { calories: 192, proteinG: 20.3, carbsG: 7.6, fatG: 10.8, fiberG: 0 },
    units: [g],
  }),
  item({
    id: "paneer",
    name: "Paneer",
    aliases: ["cottage cheese indian", "indian cheese"],
    category: "Protein",
    preparation: "Fresh",
    per100g: { calories: 265, proteinG: 18.3, carbsG: 1.2, fatG: 20.8, fiberG: 0 },
    units: [g],
  }),
  item({
    id: "milk-whole",
    name: "Milk (whole)",
    aliases: ["whole milk", "milk"],
    category: "Dairy",
    preparation: "Liquid",
    per100g: { calories: 61, proteinG: 3.2, carbsG: 4.8, fatG: 3.3, fiberG: 0 },
    units: [ml(1.03), cup(244)],
  }),
  item({
    id: "milk-skim",
    name: "Milk (skim / toned)",
    aliases: ["skim milk", "toned milk", "low fat milk"],
    category: "Dairy",
    preparation: "Liquid",
    per100g: { calories: 34, proteinG: 3.4, carbsG: 5, fatG: 0.1, fiberG: 0 },
    units: [ml(1.03), cup(245)],
  }),
  item({
    id: "yogurt-greek-plain",
    name: "Greek yogurt (plain, non-fat)",
    aliases: ["greek yogurt", "yogurt", "curd"],
    category: "Dairy",
    preparation: "Plain",
    per100g: { calories: 59, proteinG: 10, carbsG: 3.6, fatG: 0.4, fiberG: 0 },
    units: [g, cup(245)],
  }),
  item({
    id: "cottage-cheese",
    name: "Cottage cheese",
    aliases: ["cottage cheese"],
    category: "Dairy",
    preparation: "Plain",
    per100g: { calories: 98, proteinG: 11.1, carbsG: 3.4, fatG: 4.3, fiberG: 0 },
    units: [g, cup(226)],
  }),
  item({
    id: "banana",
    name: "Banana",
    aliases: ["bananas"],
    category: "Fruit",
    preparation: "Raw",
    per100g: { calories: 89, proteinG: 1.1, carbsG: 22.8, fatG: 0.3, fiberG: 2.6 },
    units: [g, piece(118)],
  }),
  item({
    id: "apple",
    name: "Apple",
    aliases: ["apples"],
    category: "Fruit",
    preparation: "Raw",
    per100g: { calories: 52, proteinG: 0.3, carbsG: 13.8, fatG: 0.2, fiberG: 2.4 },
    units: [g, piece(182)],
  }),
  item({
    id: "orange",
    name: "Orange",
    aliases: ["oranges"],
    category: "Fruit",
    preparation: "Raw",
    per100g: { calories: 47, proteinG: 0.9, carbsG: 11.8, fatG: 0.1, fiberG: 2.4 },
    units: [g, piece(131)],
  }),
  item({
    id: "blueberries",
    name: "Blueberries",
    aliases: ["blueberry"],
    category: "Fruit",
    preparation: "Raw",
    per100g: { calories: 57, proteinG: 0.7, carbsG: 14.5, fatG: 0.3, fiberG: 2.4 },
    units: [g, cup(148)],
  }),
  item({
    id: "strawberries",
    name: "Strawberries",
    aliases: ["strawberry"],
    category: "Fruit",
    preparation: "Raw",
    per100g: { calories: 32, proteinG: 0.7, carbsG: 7.7, fatG: 0.3, fiberG: 2 },
    units: [g, cup(152)],
  }),
  item({
    id: "avocado",
    name: "Avocado",
    aliases: ["avocados"],
    category: "Fruit",
    preparation: "Raw",
    per100g: { calories: 160, proteinG: 2, carbsG: 8.5, fatG: 14.7, fiberG: 6.7 },
    units: [g, piece(150)],
  }),
  item({
    id: "brown-rice-cooked",
    name: "Brown rice (cooked)",
    aliases: ["brown rice"],
    category: "Grains",
    preparation: "Cooked",
    per100g: { calories: 123, proteinG: 2.7, carbsG: 25.6, fatG: 1, fiberG: 1.6 },
    units: [g, cup(195)],
  }),
  item({
    id: "white-rice-cooked",
    name: "White rice (cooked)",
    aliases: ["white rice", "rice"],
    category: "Grains",
    preparation: "Cooked",
    per100g: { calories: 130, proteinG: 2.7, carbsG: 28.2, fatG: 0.3, fiberG: 0.4 },
    units: [g, cup(158)],
  }),
  item({
    id: "quinoa-cooked",
    name: "Quinoa (cooked)",
    aliases: ["quinoa"],
    category: "Grains",
    preparation: "Cooked",
    per100g: { calories: 120, proteinG: 4.4, carbsG: 21.3, fatG: 1.9, fiberG: 2.8 },
    units: [g, cup(185)],
  }),
  item({
    id: "pasta-cooked",
    name: "Pasta (cooked)",
    aliases: ["pasta", "noodles"],
    category: "Grains",
    preparation: "Cooked",
    per100g: { calories: 158, proteinG: 5.8, carbsG: 30.9, fatG: 0.9, fiberG: 1.8 },
    units: [g, cup(140)],
  }),
  item({
    id: "bread-whole-wheat",
    name: "Bread (whole wheat)",
    aliases: ["whole wheat bread", "wheat bread", "bread"],
    category: "Grains",
    preparation: "Baked",
    per100g: { calories: 247, proteinG: 13, carbsG: 41, fatG: 3.4, fiberG: 7 },
    units: [g, slice(28)],
  }),
  item({
    id: "bread-white",
    name: "Bread (white)",
    aliases: ["white bread"],
    category: "Grains",
    preparation: "Baked",
    per100g: { calories: 265, proteinG: 9, carbsG: 49, fatG: 3.2, fiberG: 2.7 },
    units: [g, slice(25)],
  }),
  item({
    id: "roti-whole-wheat",
    name: "Roti / chapati (whole wheat)",
    aliases: ["roti", "chapati", "phulka"],
    category: "Grains",
    preparation: "Cooked",
    per100g: { calories: 297, proteinG: 11, carbsG: 46, fatG: 7.5, fiberG: 6 },
    units: [g, piece(40)],
  }),
  item({
    id: "idli",
    name: "Idli",
    aliases: ["idlis"],
    category: "Grains",
    preparation: "Steamed",
    per100g: { calories: 130, proteinG: 4, carbsG: 26, fatG: 0.4, fiberG: 1 },
    units: [g, piece(40)],
  }),
  item({
    id: "dosa-plain",
    name: "Dosa (plain)",
    aliases: ["dosa", "dosai"],
    category: "Grains",
    preparation: "Cooked",
    per100g: { calories: 168, proteinG: 4.8, carbsG: 28, fatG: 4.7, fiberG: 1.2 },
    units: [g, piece(60)],
  }),
  item({
    id: "poha-cooked",
    name: "Poha (cooked)",
    aliases: ["poha", "flattened rice"],
    category: "Grains",
    preparation: "Cooked",
    per100g: { calories: 130, proteinG: 2.6, carbsG: 25, fatG: 2.2, fiberG: 1 },
    units: [g, cup(160)],
  }),
  item({
    id: "potato-boiled",
    name: "Potato (boiled)",
    aliases: ["potato", "boiled potato"],
    category: "Vegetable",
    preparation: "Boiled",
    per100g: { calories: 87, proteinG: 1.9, carbsG: 20.1, fatG: 0.1, fiberG: 1.8 },
    units: [g, piece(173)],
  }),
  item({
    id: "sweet-potato-baked",
    name: "Sweet potato (baked)",
    aliases: ["sweet potato"],
    category: "Vegetable",
    preparation: "Baked",
    per100g: { calories: 90, proteinG: 2, carbsG: 20.7, fatG: 0.2, fiberG: 3.3 },
    units: [g, piece(130)],
  }),
  item({
    id: "lentils-cooked",
    name: "Lentils (cooked)",
    aliases: ["lentils", "dal", "daal"],
    category: "Legume",
    preparation: "Cooked",
    per100g: { calories: 116, proteinG: 9, carbsG: 20.1, fatG: 0.4, fiberG: 7.9 },
    units: [g, cup(198)],
  }),
  item({
    id: "chickpeas-cooked",
    name: "Chickpeas (cooked)",
    aliases: ["chickpeas", "chana", "garbanzo beans"],
    category: "Legume",
    preparation: "Cooked",
    per100g: { calories: 164, proteinG: 8.9, carbsG: 27.4, fatG: 2.6, fiberG: 7.6 },
    units: [g, cup(164)],
  }),
  item({
    id: "black-beans-cooked",
    name: "Black beans (cooked)",
    aliases: ["black beans", "rajma"],
    category: "Legume",
    preparation: "Cooked",
    per100g: { calories: 132, proteinG: 8.9, carbsG: 23.7, fatG: 0.5, fiberG: 8.7 },
    units: [g, cup(172)],
  }),
  item({
    id: "edamame-cooked",
    name: "Edamame (cooked)",
    aliases: ["edamame", "soybeans"],
    category: "Legume",
    preparation: "Cooked",
    per100g: { calories: 121, proteinG: 11.9, carbsG: 8.9, fatG: 5.2, fiberG: 5.2 },
    units: [g, cup(155)],
  }),
  item({
    id: "broccoli-cooked",
    name: "Broccoli (cooked)",
    aliases: ["broccoli"],
    category: "Vegetable",
    preparation: "Cooked",
    per100g: { calories: 35, proteinG: 2.4, carbsG: 7.2, fatG: 0.4, fiberG: 3.3 },
    units: [g, cup(156)],
  }),
  item({
    id: "spinach-raw",
    name: "Spinach (raw)",
    aliases: ["spinach", "palak"],
    category: "Vegetable",
    preparation: "Raw",
    per100g: { calories: 23, proteinG: 2.9, carbsG: 3.6, fatG: 0.4, fiberG: 2.2 },
    units: [g, cup(30)],
  }),
  item({
    id: "carrot-raw",
    name: "Carrot (raw)",
    aliases: ["carrot", "carrots"],
    category: "Vegetable",
    preparation: "Raw",
    per100g: { calories: 41, proteinG: 0.9, carbsG: 9.6, fatG: 0.2, fiberG: 2.8 },
    units: [g, piece(61), cup(128)],
  }),
  item({
    id: "tomato-raw",
    name: "Tomato (raw)",
    aliases: ["tomato", "tomatoes"],
    category: "Vegetable",
    preparation: "Raw",
    per100g: { calories: 18, proteinG: 0.9, carbsG: 3.9, fatG: 0.2, fiberG: 1.2 },
    units: [g, piece(123), cup(180)],
  }),
  item({
    id: "cucumber-raw",
    name: "Cucumber (raw)",
    aliases: ["cucumber"],
    category: "Vegetable",
    preparation: "Raw",
    per100g: { calories: 15, proteinG: 0.7, carbsG: 3.6, fatG: 0.1, fiberG: 0.5 },
    units: [g, cup(104)],
  }),
  item({
    id: "bell-pepper-raw",
    name: "Bell pepper (raw)",
    aliases: ["bell pepper", "capsicum", "red pepper"],
    category: "Vegetable",
    preparation: "Raw",
    per100g: { calories: 31, proteinG: 1, carbsG: 6, fatG: 0.3, fiberG: 2.1 },
    units: [g, cup(149), piece(119)],
  }),
  item({
    id: "onion-raw",
    name: "Onion (raw)",
    aliases: ["onion", "onions"],
    category: "Vegetable",
    preparation: "Raw",
    per100g: { calories: 40, proteinG: 1.1, carbsG: 9.3, fatG: 0.1, fiberG: 1.7 },
    units: [g, piece(110)],
  }),
  item({
    id: "garlic",
    name: "Garlic",
    aliases: ["garlic clove"],
    category: "Vegetable",
    preparation: "Raw",
    per100g: { calories: 149, proteinG: 6.4, carbsG: 33.1, fatG: 0.5, fiberG: 2.1 },
    units: [g, clove(3)],
  }),
  item({
    id: "almonds",
    name: "Almonds",
    aliases: ["almond"],
    category: "Nuts and seeds",
    preparation: "Raw",
    per100g: { calories: 579, proteinG: 21.2, carbsG: 21.6, fatG: 49.9, fiberG: 12.5 },
    units: [g, piece(1.2), cup(143)],
  }),
  item({
    id: "peanut-butter",
    name: "Peanut butter",
    aliases: ["peanut spread"],
    category: "Nuts and seeds",
    preparation: "Butter",
    per100g: { calories: 588, proteinG: 25, carbsG: 20, fatG: 50, fiberG: 6 },
    units: [g, tbsp(16)],
  }),
  item({
    id: "olive-oil",
    name: "Olive oil",
    aliases: ["oil", "cooking oil"],
    category: "Fats",
    preparation: "Liquid",
    per100g: { calories: 884, proteinG: 0, carbsG: 0, fatG: 100, fiberG: 0 },
    units: [ml(0.91), tbsp(13.5), tsp(4.5)],
  }),
  item({
    id: "butter",
    name: "Butter",
    aliases: ["salted butter"],
    category: "Fats",
    preparation: "Solid",
    per100g: { calories: 717, proteinG: 0.9, carbsG: 0.1, fatG: 81.1, fiberG: 0 },
    units: [g, tbsp(14.2)],
  }),
  item({
    id: "honey",
    name: "Honey",
    aliases: ["honey"],
    category: "Sweetener",
    preparation: "Liquid",
    per100g: { calories: 304, proteinG: 0.3, carbsG: 82.4, fatG: 0, fiberG: 0.2 },
    units: [g, tbsp(21)],
  }),
  item({
    id: "wheat-flour",
    name: "Wheat flour (whole wheat)",
    aliases: ["flour", "atta", "whole wheat flour"],
    category: "Grains",
    preparation: "Dry",
    per100g: { calories: 364, proteinG: 10.3, carbsG: 76.3, fatG: 1, fiberG: 2.7 },
    units: [g, cup(120)],
  }),
  item({
    id: "ragi-flour",
    name: "Ragi flour (finger millet)",
    aliases: ["ragi", "finger millet", "millet flour"],
    category: "Grains",
    preparation: "Dry",
    per100g: { calories: 336, proteinG: 7.3, carbsG: 72, fatG: 1.3, fiberG: 3.6 },
    units: [g, cup(120)],
  }),
  item({
    id: "besan",
    name: "Besan (chickpea flour)",
    aliases: ["gram flour", "chickpea flour"],
    category: "Legume",
    preparation: "Dry",
    per100g: { calories: 387, proteinG: 22.4, carbsG: 57.8, fatG: 6.7, fiberG: 10.8 },
    units: [g, cup(92)],
  }),
  item({
    id: "hummus",
    name: "Hummus",
    aliases: ["houmous"],
    category: "Legume",
    preparation: "Blended",
    per100g: { calories: 166, proteinG: 7.9, carbsG: 14.3, fatG: 9.6, fiberG: 6 },
    units: [g, tbsp(15)],
  }),
  item({
    id: "soy-sauce",
    name: "Soy sauce",
    aliases: ["soya sauce"],
    category: "Condiment",
    preparation: "Liquid",
    per100g: { calories: 53, proteinG: 8.1, carbsG: 4.9, fatG: 0.6, fiberG: 0.8 },
    units: [ml(1.2), tbsp(16)],
  }),
  item({
    id: "lemon-juice",
    name: "Lemon juice",
    aliases: ["lemon", "lime juice"],
    category: "Condiment",
    preparation: "Liquid",
    per100g: { calories: 22, proteinG: 0.4, carbsG: 6.9, fatG: 0.2, fiberG: 0.3 },
    units: [ml(1.03), tbsp(15)],
  }),
  item({
    id: "dark-chocolate",
    name: "Dark chocolate (70-85%)",
    aliases: ["dark chocolate", "chocolate"],
    category: "Snack",
    preparation: "Solid",
    per100g: { calories: 598, proteinG: 7.8, carbsG: 45.9, fatG: 42.6, fiberG: 10.9 },
    units: [g, piece(10)],
  }),
  item({
    id: "whey-protein",
    name: "Whey protein powder",
    aliases: ["protein powder", "whey"],
    category: "Supplement",
    preparation: "Powder",
    per100g: { calories: 400, proteinG: 80, carbsG: 8, fatG: 6, fiberG: 1 },
    units: [g, scoop(30)],
  }),
];

export const foodCatalogById = new Map(
  foodCatalog.map((catalogItem) => [catalogItem.id, catalogItem]),
);

const normalize = (value: string): string =>
  value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

export const findFoodCatalogItem = (id: string): FoodCatalogItem | null =>
  foodCatalogById.get(id) ?? null;

export const matchFoodCatalogItem = (nameOrId: string): FoodCatalogItem | null => {
  const normalized = normalize(nameOrId);

  if (!normalized) {
    return null;
  }

  const byId = foodCatalogById.get(nameOrId);

  if (byId) {
    return byId;
  }

  let bestMatch: FoodCatalogItem | null = null;
  let bestScore = 0;

  for (const catalogItem of foodCatalog) {
    const candidates = [catalogItem.name, ...catalogItem.aliases].map(normalize);

    for (const candidate of candidates) {
      if (candidate === normalized) {
        return catalogItem;
      }

      const score = candidate.includes(normalized)
        ? normalized.length
        : normalized.includes(candidate)
          ? candidate.length
          : 0;

      if (score > bestScore) {
        bestScore = score;
        bestMatch = catalogItem;
      }
    }
  }

  return bestScore >= 4 ? bestMatch : null;
};
