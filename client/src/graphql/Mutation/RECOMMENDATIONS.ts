import { gql } from "graphql-request";

export const RECOMMEND_FOOD = gql`
  mutation RecommendFood($input: FoodRecommendationRequestInput!) {
    recommendFood(input: $input) {
      mealName
      mealType
      ingredients {
        name
        foodItemId
        quantity
        unit
        calories
        proteinG
        carbsG
        fatG
        fiberG
        matched
        nutritionSource
      }
      totalCalories
      totalProteinG
      totalCarbsG
      totalFatG
      totalFiberG
      preparation
      reason
      cautions
      isEstimated
      nutritionNote
    }
  }
`;

export const RECOMMEND_WORKOUT = gql`
  mutation RecommendWorkout($input: WorkoutRecommendationRequestInput!) {
    recommendWorkout(input: $input) {
      workoutName
      workoutType
      exercises {
        name
        sets
        reps
        weightKg
        durationMinutes
        restSeconds
        notes
      }
      estimatedDurationMinutes
      intensity
      reason
      precautions
    }
  }
`;
