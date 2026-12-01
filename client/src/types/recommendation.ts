export interface FoodUnitOption {
  unit: string;
  label: string;
  gramsPerUnit: number;
}

export interface FoodCatalogItem {
  id: string;
  name: string;
  category: string;
  preparation: string;
  caloriesPer100g: number;
  proteinPer100g: number;
  carbsPer100g: number;
  fatPer100g: number;
  fiberPer100g: number;
  units: FoodUnitOption[];
  source: string;
  isEstimated: boolean;
  notes?: string | null;
}

export interface FoodNutritionPreview {
  foodItemId: string;
  foodName: string;
  quantity: number;
  unit: string;
  unitLabel: string;
  totalGrams: number;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
  source: string;
  isEstimated: boolean;
}

export interface RecommendedIngredient {
  name: string;
  foodItemId?: string | null;
  quantity: number;
  unit: string;
  calories?: number | null;
  proteinG?: number | null;
  carbsG?: number | null;
  fatG?: number | null;
  fiberG?: number | null;
  matched: boolean;
  nutritionSource?: string | null;
}

export interface FoodRecommendation {
  mealName: string;
  mealType: string;
  ingredients: RecommendedIngredient[];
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

export interface RecommendedExercise {
  name: string;
  sets?: number | null;
  reps?: number | null;
  weightKg?: number | null;
  durationMinutes?: number | null;
  restSeconds?: number | null;
  notes?: string | null;
}

export interface WorkoutRecommendation {
  workoutName: string;
  workoutType: string;
  exercises: RecommendedExercise[];
  estimatedDurationMinutes: number;
  intensity: string;
  reason: string;
  precautions: string[];
}

export interface FoodRecommendationRequest {
  request: string;
  feedback?: string | null;
  previousRecommendation?: string | null;
}

export interface WorkoutRecommendationRequest {
  request: string;
  feedback?: string | null;
  previousRecommendation?: string | null;
}
