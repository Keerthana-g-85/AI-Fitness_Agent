import { Arg, Ctx, Float, ID, Int, Mutation, Query, Resolver } from "type-graphql";
import { GraphQLError } from "graphql";
import {
  FoodRecommendationRequestInput,
  WorkoutRecommendationRequestInput,
} from "../Arguments/RecommendationArguments";
import type { FoodCatalogItem } from "../Nutrition/foodCatalog";
import NutritionService, { NutritionError } from "../Nutrition/NutritionService";
import type { NutritionPreview } from "../Nutrition/NutritionService";
import {
  FoodCatalogItemResponse,
  FoodNutritionPreviewResponse,
  FoodRecommendationResponse,
  WorkoutRecommendationResponse,
} from "../Response/RecommendationResponse";
import FoodRecommendationService from "../AI/services/foodRecommendationService";
import WorkoutRecommendationService from "../AI/services/workoutRecommendationService";
import { RecommendationError } from "../AI/types/recommendationTypes";

interface RecommendationContext {
  userId?: string | null;
}

const requireAuthentication = (userId?: string | null): string => {
  if (!userId) {
    throw new GraphQLError("Authentication required", {
      extensions: { code: "UNAUTHENTICATED" },
    });
  }

  return userId;
};

const validateRequest = (value: string): string => {
  const trimmed = value.trim();

  if (!trimmed) {
    throw new GraphQLError("Describe what you want a recommendation for", {
      extensions: { code: "BAD_USER_INPUT" },
    });
  }

  if (trimmed.length > 1000) {
    throw new GraphQLError("Request must be 1000 characters or fewer", {
      extensions: { code: "BAD_USER_INPUT" },
    });
  }

  return trimmed;
};

const toCatalogResponse = (item: FoodCatalogItem): FoodCatalogItemResponse => ({
  id: item.id,
  name: item.name,
  category: item.category,
  preparation: item.preparation,
  caloriesPer100g: item.per100g.calories,
  proteinPer100g: item.per100g.proteinG,
  carbsPer100g: item.per100g.carbsG,
  fatPer100g: item.per100g.fatG,
  fiberPer100g: item.per100g.fiberG,
  units: item.units.map((unit) => ({
    unit: unit.unit,
    label: unit.label,
    gramsPerUnit: unit.gramsPerUnit,
  })),
  source: item.source,
  isEstimated: item.isEstimated,
  notes: item.notes,
});

const toPreviewResponse = (
  preview: NutritionPreview,
): FoodNutritionPreviewResponse => ({
  foodItemId: preview.foodItem.id,
  foodName: preview.foodItem.name,
  quantity: preview.quantity,
  unit: preview.unit,
  unitLabel: preview.unitLabel,
  totalGrams: preview.totalGrams,
  calories: preview.nutrition.calories,
  proteinG: preview.nutrition.proteinG,
  carbsG: preview.nutrition.carbsG,
  fatG: preview.nutrition.fatG,
  fiberG: preview.nutrition.fiberG,
  source: preview.source,
  isEstimated: preview.isEstimated,
});

@Resolver()
export default class RecommendationResolver {
  private readonly nutritionService = new NutritionService();
  private readonly foodRecommendationService = new FoodRecommendationService();
  private readonly workoutRecommendationService =
    new WorkoutRecommendationService();

  @Query(() => [FoodCatalogItemResponse])
  async getFoodCatalog(
    @Arg("search", () => String, { nullable: true }) search: string | undefined,
    @Arg("limit", () => Int, { nullable: true }) limit: number | undefined,
    @Ctx() context: RecommendationContext,
  ): Promise<FoodCatalogItemResponse[]> {
    requireAuthentication(context.userId);

    return this.nutritionService
      .search(search ?? null, limit ?? 200)
      .map(toCatalogResponse);
  }

  @Query(() => FoodNutritionPreviewResponse)
  async previewFoodNutrition(
    @Arg("foodItemId", () => ID) foodItemId: string,
    @Arg("quantity", () => Float) quantity: number,
    @Arg("unit", () => String) unit: string,
    @Ctx() context: RecommendationContext,
  ): Promise<FoodNutritionPreviewResponse> {
    requireAuthentication(context.userId);

    try {
      return toPreviewResponse(
        this.nutritionService.preview(foodItemId, quantity, unit),
      );
    } catch (error) {
      if (error instanceof NutritionError) {
        throw new GraphQLError(error.message, {
          extensions: { code: "BAD_USER_INPUT" },
        });
      }

      throw error;
    }
  }

  @Mutation(() => FoodRecommendationResponse)
  async recommendFood(
    @Arg("input", () => FoodRecommendationRequestInput)
    input: FoodRecommendationRequestInput,
    @Ctx() context: RecommendationContext,
  ): Promise<FoodRecommendationResponse> {
    const userId = requireAuthentication(context.userId);
    const request = validateRequest(input.request);

    try {
      return await this.foodRecommendationService.recommend(userId, {
        request,
        feedback: input.feedback ?? null,
        previousRecommendation: input.previousRecommendation ?? null,
      });
    } catch (error) {
      if (error instanceof RecommendationError) {
        throw new GraphQLError(error.message, {
          extensions: { code: "BAD_USER_INPUT" },
        });
      }

      console.error("Food recommendation failed:", error);

      throw new GraphQLError("Unable to generate a food recommendation", {
        extensions: { code: "AI_SERVICE_UNAVAILABLE" },
      });
    }
  }

  @Mutation(() => WorkoutRecommendationResponse)
  async recommendWorkout(
    @Arg("input", () => WorkoutRecommendationRequestInput)
    input: WorkoutRecommendationRequestInput,
    @Ctx() context: RecommendationContext,
  ): Promise<WorkoutRecommendationResponse> {
    const userId = requireAuthentication(context.userId);
    const request = validateRequest(input.request);

    try {
      return await this.workoutRecommendationService.recommend(userId, {
        request,
        feedback: input.feedback ?? null,
        previousRecommendation: input.previousRecommendation ?? null,
      });
    } catch (error) {
      if (error instanceof RecommendationError) {
        throw new GraphQLError(error.message, {
          extensions: { code: "BAD_USER_INPUT" },
        });
      }

      console.error("Workout recommendation failed:", error);

      throw new GraphQLError("Unable to generate a workout recommendation", {
        extensions: { code: "AI_SERVICE_UNAVAILABLE" },
      });
    }
  }
}
