import { ClientError } from "graphql-request";
import { graphqlClient } from "./graphqlClient";
import {
  GET_FOOD_CATALOG,
  PREVIEW_FOOD_NUTRITION,
} from "../graphql/Query/FOOD_NUTRITION";
import {
  RECOMMEND_FOOD,
  RECOMMEND_WORKOUT,
} from "../graphql/Mutation/RECOMMENDATIONS";
import type {
  FoodCatalogItem,
  FoodNutritionPreview,
  FoodRecommendation,
  FoodRecommendationRequest,
  WorkoutRecommendation,
  WorkoutRecommendationRequest,
} from "../types/recommendation";

interface FoodCatalogData {
  getFoodCatalog: FoodCatalogItem[];
}

interface PreviewNutritionData {
  previewFoodNutrition: FoodNutritionPreview;
}

interface FoodRecommendationData {
  recommendFood: FoodRecommendation;
}

interface WorkoutRecommendationData {
  recommendWorkout: WorkoutRecommendation;
}

export const recommendationQueryKeys = {
  catalog: ["food-catalog"] as const,
  preview: (foodItemId: string, quantity: number, unit: string) =>
    ["food-nutrition-preview", foodItemId, quantity, unit] as const,
};

export const getFoodCatalog = async (
  search?: string,
  limit = 200,
): Promise<FoodCatalogItem[]> => {
  const data = await graphqlClient.request<
    FoodCatalogData,
    { search?: string; limit: number }
  >(GET_FOOD_CATALOG, { limit, ...(search ? { search } : {}) });

  return data.getFoodCatalog;
};

export const getFoodNutritionPreview = async (
  foodItemId: string,
  quantity: number,
  unit: string,
): Promise<FoodNutritionPreview> => {
  const data = await graphqlClient.request<
    PreviewNutritionData,
    { foodItemId: string; quantity: number; unit: string }
  >(PREVIEW_FOOD_NUTRITION, { foodItemId, quantity, unit });

  return data.previewFoodNutrition;
};

export const recommendFood = async (
  input: FoodRecommendationRequest,
): Promise<FoodRecommendation> => {
  const data = await graphqlClient.request<
    FoodRecommendationData,
    { input: FoodRecommendationRequest }
  >(RECOMMEND_FOOD, { input });

  return data.recommendFood;
};

export const recommendWorkout = async (
  input: WorkoutRecommendationRequest,
): Promise<WorkoutRecommendation> => {
  const data = await graphqlClient.request<
    WorkoutRecommendationData,
    { input: WorkoutRecommendationRequest }
  >(RECOMMEND_WORKOUT, { input });

  return data.recommendWorkout;
};

export const getRecommendationErrorMessage = (error: unknown): string => {
  if (error instanceof ClientError) {
    return (
      error.response.errors?.[0]?.message ??
      "Unable to generate a recommendation right now"
    );
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "Something went wrong. Please try again.";
};
