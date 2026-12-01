import { gql } from "graphql-request";

export const GET_FOOD_CATALOG = gql`
  query GetFoodCatalog($search: String, $limit: Int) {
    getFoodCatalog(search: $search, limit: $limit) {
      id
      name
      category
      preparation
      caloriesPer100g
      proteinPer100g
      carbsPer100g
      fatPer100g
      fiberPer100g
      units {
        unit
        label
        gramsPerUnit
      }
      source
      isEstimated
      notes
    }
  }
`;

export const PREVIEW_FOOD_NUTRITION = gql`
  query PreviewFoodNutrition(
    $foodItemId: ID!
    $quantity: Float!
    $unit: String!
  ) {
    previewFoodNutrition(
      foodItemId: $foodItemId
      quantity: $quantity
      unit: $unit
    ) {
      foodItemId
      foodName
      quantity
      unit
      unitLabel
      totalGrams
      calories
      proteinG
      carbsG
      fatG
      fiberG
      source
      isEstimated
    }
  }
`;
