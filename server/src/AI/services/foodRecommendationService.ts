import type { FoodCatalogItem } from "../../Nutrition/foodCatalog";
import NutritionService, { NutritionError } from "../../Nutrition/NutritionService";
import { createOllamaModel } from "../config/ollama";
import { buildFoodRecommendationMessages } from "../prompts/foodPrompt";
import { buildFoodContext } from "../tools/userContext";
import {
  FOOD_MEAL_TYPES,
  FOOD_RECOMMENDATION_SCHEMA,
  RecommendationError,
} from "../types/recommendationTypes";

export interface FoodRecommendationIngredientResult {
  name: string;
  foodItemId: string | null;
  quantity: number;
  unit: string;
  calories: number | null;
  proteinG: number | null;
  carbsG: number | null;
  fatG: number | null;
  fiberG: number | null;
  matched: boolean;
  nutritionSource: string | null;
}

export interface FoodRecommendationResult {
  mealName: string;
  mealType: string;
  ingredients: FoodRecommendationIngredientResult[];
  totalCalories: number;
  totalProteinG: number;
  totalCarbsG: number;
  totalFatG: number;
  totalFiberG: number;
  preparation: string[];
  reason: string;
  cautions: string[];
  isEstimated: boolean;
  nutritionNote: string;
}

const TREE_NUTS = ["almond", "cashew", "walnut", "pistachio", "hazelnut"];

const ALLERGEN_KEYWORDS: Record<string, string[]> = {
  dairy: ["milk", "yogurt", "curd", "paneer", "cheese", "butter"],
  lactose: ["milk", "yogurt", "curd", "paneer", "cheese", "butter"],
  milk: ["milk", "yogurt", "curd", "paneer", "cheese", "butter"],
  egg: ["egg"],
  gluten: ["wheat", "bread", "pasta", "flour", "roti", "chapati", "dosa", "idli", "ragi", "besan", "poha"],
  wheat: ["wheat", "bread", "pasta", "flour", "roti", "chapati"],
  "tree nut": TREE_NUTS,
  nuts: [...TREE_NUTS, "peanut"],
  peanut: ["peanut"],
  soy: ["soy", "tofu", "edamame", "tempeh"],
  fish: ["salmon", "tuna", "cod", "fish"],
  shellfish: ["shrimp", "prawn", "crab", "lobster"],
  seafood: ["salmon", "tuna", "cod", "shrimp", "prawn", "fish"],
  sesame: ["sesame", "tahini"],
};

const normalize = (value: string): string =>
  value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

const round = (value: number): number =>
  Math.round((value + Number.EPSILON) * 100) / 100;

const uniqueStrings = (values: string[]): string[] => [
  ...new Set(values.map((value) => value.trim()).filter(Boolean)),
];

const singularize = (value: string): string =>
  value
    .split(" ")
    .map((word) =>
      word.length > 3 && word.endsWith("s") && !word.endsWith("ss")
        ? word.slice(0, -1)
        : word,
    )
    .join(" ");

const containsPhrase = (value: string, phrase: string): boolean => {
  const valueTokens = value.split(" ").filter(Boolean);
  const phraseTokens = phrase.split(" ").filter(Boolean);

  if (phraseTokens.length === 0 || phraseTokens.length > valueTokens.length) {
    return false;
  }

  return valueTokens.some((_, index) =>
    phraseTokens.every((token, offset) => valueTokens[index + offset] === token),
  );
};

const buildAvoidTermSet = (terms: string[]): string[] => {
  const result = new Set<string>();

  for (const term of terms) {
    const normalized = normalize(term);

    if (!normalized) {
      continue;
    }

    const singular = singularize(normalized);
    result.add(normalized);
    result.add(singular);

    for (const [key, words] of Object.entries(ALLERGEN_KEYWORDS)) {
      const normalizedKey = normalize(key);

      if (
        containsPhrase(normalized, normalizedKey) ||
        containsPhrase(singular, normalizedKey)
      ) {
        for (const word of words) {
          result.add(word);
        }
      }
    }
  }

  return [...result];
};

const findAvoidedTerm = (
  ingredientName: string,
  catalogItem: FoodCatalogItem | null,
  avoidTerms: string[],
): string | null => {
  const candidates = [
    ingredientName,
    catalogItem?.name ?? "",
    ...(catalogItem?.aliases ?? []),
  ]
    .map(normalize)
    .filter(Boolean);

  for (const term of avoidTerms) {
    if (candidates.some((candidate) => candidate.includes(term))) {
      return term;
    }
  }

  return null;
};

const normalizeMealType = (value: string): string => {
  const normalized = normalize(value).replace(/ /g, "_");

  return (FOOD_MEAL_TYPES as readonly string[]).includes(normalized)
    ? normalized
    : "other";
};

export default class FoodRecommendationService {
  private readonly nutritionService = new NutritionService();

  async recommend(
    userId: string,
    request: {
      request: string;
      feedback?: string | null | undefined;
      previousRecommendation?: string | null | undefined;
    },
  ): Promise<FoodRecommendationResult> {
    const context = await buildFoodContext(userId);
    const messages = buildFoodRecommendationMessages(context, request);
    const model = createOllamaModel().withStructuredOutput(
      FOOD_RECOMMENDATION_SCHEMA,
      { name: "FoodRecommendation" },
    );

    let raw;

    try {
      raw = await model.invoke(messages);
    } catch (error) {
      console.error("Food recommendation model failed:", error);
      throw new RecommendationError(
        "Unable to generate a food recommendation. Make sure Ollama is running and the configured model is available.",
      );
    }

    const avoidTerms = buildAvoidTermSet(context.avoidTerms);
    const ingredients: FoodRecommendationIngredientResult[] = [];
    const warnings: string[] = [];
    let removedText = false;
    const totals = {
      calories: 0,
      proteinG: 0,
      carbsG: 0,
      fatG: 0,
      fiberG: 0,
    };

    for (const ingredient of raw.ingredients) {
      const catalogItem =
        this.nutritionService.resolveFood(ingredient.foodItemId ?? "") ??
        this.nutritionService.resolveFood(ingredient.name);
      const avoidedTerm = findAvoidedTerm(
        ingredient.name,
        catalogItem,
        avoidTerms,
      );

      if (avoidedTerm) {
        warnings.push(
          `Removed ${ingredient.name} because it conflicts with your recorded restriction: ${avoidedTerm}.`,
        );
        continue;
      }

      if (!catalogItem) {
        warnings.push(
          `${ingredient.name} is not in the nutrition reference catalog, so its nutrition is excluded from totals.`,
        );
        ingredients.push({
          name: ingredient.name,
          foodItemId: null,
          quantity: ingredient.quantity,
          unit: ingredient.unit,
          calories: null,
          proteinG: null,
          carbsG: null,
          fatG: null,
          fiberG: null,
          matched: false,
          nutritionSource: null,
        });
        continue;
      }

      try {
        const preview = this.nutritionService.calculate(
          catalogItem,
          ingredient.quantity,
          ingredient.unit,
        );

        ingredients.push({
          name: catalogItem.name,
          foodItemId: catalogItem.id,
          quantity: preview.quantity,
          unit: preview.unit,
          calories: preview.nutrition.calories,
          proteinG: preview.nutrition.proteinG,
          carbsG: preview.nutrition.carbsG,
          fatG: preview.nutrition.fatG,
          fiberG: preview.nutrition.fiberG,
          matched: true,
          nutritionSource: preview.source,
        });

        totals.calories += preview.nutrition.calories;
        totals.proteinG += preview.nutrition.proteinG;
        totals.carbsG += preview.nutrition.carbsG;
        totals.fatG += preview.nutrition.fatG;
        totals.fiberG += preview.nutrition.fiberG;
      } catch (error) {
        if (error instanceof NutritionError) {
          warnings.push(`${ingredient.name}: ${error.message}`);
          ingredients.push({
            name: ingredient.name,
            foodItemId: null,
            quantity: ingredient.quantity,
            unit: ingredient.unit,
            calories: null,
            proteinG: null,
            carbsG: null,
            fatG: null,
            fiberG: null,
            matched: false,
            nutritionSource: null,
          });
          continue;
        }

        throw error;
      }
    }

    if (ingredients.length === 0) {
      throw new RecommendationError(
        "The generated meal conflicted with your recorded restrictions. Please try again with more specific preferences.",
      );
    }

    const filterText = (value: string): boolean => {
      if (!findAvoidedTerm(value, null, avoidTerms)) {
        return true;
      }

      removedText = true;

      return false;
    };

    const matchedNames = ingredients
      .filter((ingredient) => ingredient.matched)
      .map((ingredient) => ingredient.name);
    const suggestedName =
      matchedNames.length > 0
        ? matchedNames.slice(0, 2).join(" & ")
        : "Personalized meal";
    const mealNameMentionsAvoided = Boolean(
      findAvoidedTerm(raw.mealName, null, avoidTerms),
    );
    const mealName = mealNameMentionsAvoided ? suggestedName : raw.mealName;
    const preparation = (raw.preparation ?? []).filter(filterText);
    const rawCautions = raw.cautions ?? [];

    if (mealNameMentionsAvoided) {
      removedText = true;
    }

    if (removedText) {
      warnings.push(
        "Some AI-generated text mentioning a restricted item was omitted. Rely on the final ingredient list above.",
      );
    }

    const matchedCount = ingredients.filter((ingredient) => ingredient.matched).length;
    const nutritionNote =
      matchedCount === ingredients.length
        ? "Nutrition totals are deterministic estimates calculated from the reference catalog using the suggested ingredient quantities. Treat them as estimates, not packaging-level facts."
        : `Nutrition totals include ${matchedCount} of ${ingredients.length} suggested ingredients that matched the reference catalog. Unmatched ingredients are excluded from totals.`;

    return {
      mealName,
      mealType: normalizeMealType(raw.mealType),
      ingredients,
      totalCalories: round(totals.calories),
      totalProteinG: round(totals.proteinG),
      totalCarbsG: round(totals.carbsG),
      totalFatG: round(totals.fatG),
      totalFiberG: round(totals.fiberG),
      preparation,
      reason: raw.reason,
      cautions: uniqueStrings([...rawCautions, ...warnings]),
      isEstimated: true,
      nutritionNote,
    };
  }
}
