import { Field, Float, ID, Int, ObjectType } from "type-graphql";

@ObjectType()
export class FoodUnitResponse {
  @Field(() => String)
  unit!: string;

  @Field(() => String)
  label!: string;

  @Field(() => Float)
  gramsPerUnit!: number;
}

@ObjectType()
export class FoodCatalogItemResponse {
  @Field(() => ID)
  id!: string;

  @Field(() => String)
  name!: string;

  @Field(() => String)
  category!: string;

  @Field(() => String)
  preparation!: string;

  @Field(() => Float)
  caloriesPer100g!: number;

  @Field(() => Float)
  proteinPer100g!: number;

  @Field(() => Float)
  carbsPer100g!: number;

  @Field(() => Float)
  fatPer100g!: number;

  @Field(() => Float)
  fiberPer100g!: number;

  @Field(() => [FoodUnitResponse])
  units!: FoodUnitResponse[];

  @Field(() => String)
  source!: string;

  @Field(() => Boolean)
  isEstimated!: boolean;

  @Field(() => String, { nullable: true })
  notes?: string | null;
}

@ObjectType()
export class FoodNutritionPreviewResponse {
  @Field(() => ID)
  foodItemId!: string;

  @Field(() => String)
  foodName!: string;

  @Field(() => Float)
  quantity!: number;

  @Field(() => String)
  unit!: string;

  @Field(() => String)
  unitLabel!: string;

  @Field(() => Float)
  totalGrams!: number;

  @Field(() => Float)
  calories!: number;

  @Field(() => Float)
  proteinG!: number;

  @Field(() => Float)
  carbsG!: number;

  @Field(() => Float)
  fatG!: number;

  @Field(() => Float)
  fiberG!: number;

  @Field(() => String)
  source!: string;

  @Field(() => Boolean)
  isEstimated!: boolean;
}

@ObjectType()
export class RecommendedIngredientResponse {
  @Field(() => String)
  name!: string;

  @Field(() => ID, { nullable: true })
  foodItemId?: string | null;

  @Field(() => Float)
  quantity!: number;

  @Field(() => String)
  unit!: string;

  @Field(() => Float, { nullable: true })
  calories?: number | null;

  @Field(() => Float, { nullable: true })
  proteinG?: number | null;

  @Field(() => Float, { nullable: true })
  carbsG?: number | null;

  @Field(() => Float, { nullable: true })
  fatG?: number | null;

  @Field(() => Float, { nullable: true })
  fiberG?: number | null;

  @Field(() => Boolean)
  matched!: boolean;

  @Field(() => String, { nullable: true })
  nutritionSource?: string | null;
}

@ObjectType()
export class FoodRecommendationResponse {
  @Field(() => String)
  mealName!: string;

  @Field(() => String)
  mealType!: string;

  @Field(() => [RecommendedIngredientResponse])
  ingredients!: RecommendedIngredientResponse[];

  @Field(() => Float)
  totalCalories!: number;

  @Field(() => Float)
  totalProteinG!: number;

  @Field(() => Float)
  totalCarbsG!: number;

  @Field(() => Float)
  totalFatG!: number;

  @Field(() => Float)
  totalFiberG!: number;

  @Field(() => [String])
  preparation!: string[];

  @Field(() => String)
  reason!: string;

  @Field(() => [String])
  cautions!: string[];

  @Field(() => Boolean)
  isEstimated!: boolean;

  @Field(() => String)
  nutritionNote!: string;
}

@ObjectType()
export class RecommendedExerciseResponse {
  @Field(() => String)
  name!: string;

  @Field(() => Int, { nullable: true })
  sets?: number | null;

  @Field(() => Int, { nullable: true })
  reps?: number | null;

  @Field(() => Float, { nullable: true })
  weightKg?: number | null;

  @Field(() => Int, { nullable: true })
  durationMinutes?: number | null;

  @Field(() => Int, { nullable: true })
  restSeconds?: number | null;

  @Field(() => String, { nullable: true })
  notes?: string | null;
}

@ObjectType()
export class WorkoutRecommendationResponse {
  @Field(() => String)
  workoutName!: string;

  @Field(() => String)
  workoutType!: string;

  @Field(() => [RecommendedExerciseResponse])
  exercises!: RecommendedExerciseResponse[];

  @Field(() => Int)
  estimatedDurationMinutes!: number;

  @Field(() => String)
  intensity!: string;

  @Field(() => String)
  reason!: string;

  @Field(() => [String])
  precautions!: string[];
}
