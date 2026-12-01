import type { FoodCatalogItem, FoodUnit, NutrientValues } from "./foodCatalog";
import {
  findFoodCatalogItem,
  foodCatalog,
  matchFoodCatalogItem,
} from "./foodCatalog";

export class NutritionError extends Error {}

export interface NutritionPreview {
  foodItem: FoodCatalogItem;
  quantity: number;
  unit: string;
  unitLabel: string;
  totalGrams: number;
  nutrition: NutrientValues;
  source: string;
  isEstimated: boolean;
}

const UNIT_ALIASES: Record<string, string> = {
  g: "g",
  gram: "g",
  grams: "g",
  gm: "g",
  gms: "g",
  ml: "ml",
  milliliter: "ml",
  milliliters: "ml",
  millilitre: "ml",
  millilitres: "ml",
  piece: "piece",
  pieces: "piece",
  pc: "piece",
  pcs: "piece",
  unit: "piece",
  units: "piece",
  cup: "cup",
  cups: "cup",
  tbsp: "tbsp",
  tablespoon: "tbsp",
  tablespoons: "tbsp",
  tsp: "tsp",
  teaspoon: "tsp",
  teaspoons: "tsp",
  slice: "slice",
  slices: "slice",
  clove: "clove",
  cloves: "clove",
  scoop: "scoop",
  scoops: "scoop",
};

const normalizeUnit = (unit: string): string => {
  const normalized = unit.trim().toLowerCase();

  return UNIT_ALIASES[normalized] ?? normalized;
};

const round = (value: number): number =>
  Math.round((value + Number.EPSILON) * 100) / 100;

const multiplyNutrients = (values: NutrientValues, factor: number): NutrientValues => ({
  calories: round(values.calories * factor),
  proteinG: round(values.proteinG * factor),
  carbsG: round(values.carbsG * factor),
  fatG: round(values.fatG * factor),
  fiberG: round(values.fiberG * factor),
});

const ensureQuantity = (quantity: number): number => {
  if (!Number.isFinite(quantity) || quantity <= 0) {
    throw new NutritionError("Quantity must be greater than zero");
  }

  if (quantity > 100000) {
    throw new NutritionError("Quantity is too large");
  }

  return quantity;
};

export default class NutritionService {
  search(search?: string | null, limit = 100): FoodCatalogItem[] {
    const term = (search ?? "").trim().toLowerCase();

    const matches = term
      ? foodCatalog.filter((catalogItem) =>
          [catalogItem.name, catalogItem.preparation, catalogItem.category, ...catalogItem.aliases]
            .join(" ")
            .toLowerCase()
            .includes(term),
        )
      : [...foodCatalog];

    return matches
      .sort((a, b) => a.name.localeCompare(b.name))
      .slice(0, Math.min(Math.max(limit, 1), 200));
  }

  getById(id: string): FoodCatalogItem {
    const catalogItem = findFoodCatalogItem(id);

    if (!catalogItem) {
      throw new NutritionError("Select a food from the nutrition catalog");
    }

    return catalogItem;
  }

  resolveFood(nameOrId: string): FoodCatalogItem | null {
    return findFoodCatalogItem(nameOrId) ?? matchFoodCatalogItem(nameOrId);
  }

  resolveUnit(catalogItem: FoodCatalogItem, unit: string): FoodUnit {
    const normalized = normalizeUnit(unit);
    const allowed = catalogItem.units.find(
      (option) => option.unit === normalized,
    );

    if (!allowed) {
      const labels = catalogItem.units.map((option) => option.label).join(", ");

      throw new NutritionError(
        `Unsupported unit "${unit}" for ${catalogItem.name}. Use one of: ${labels}`,
      );
    }

    return allowed;
  }

  calculate(
    catalogItem: FoodCatalogItem,
    quantityInput: number,
    unitInput: string,
  ): NutritionPreview {
    const quantity = ensureQuantity(quantityInput);
    const unit = this.resolveUnit(catalogItem, unitInput);
    const totalGrams = quantity * unit.gramsPerUnit;

    return {
      foodItem: catalogItem,
      quantity,
      unit: unit.unit,
      unitLabel: unit.label,
      totalGrams: round(totalGrams),
      nutrition: multiplyNutrients(catalogItem.per100g, totalGrams / 100),
      source: catalogItem.source,
      isEstimated: catalogItem.isEstimated,
    };
  }

  preview(foodItemId: string, quantity: number, unit: string): NutritionPreview {
    return this.calculate(this.getById(foodItemId), quantity, unit);
  }
}
