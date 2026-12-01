import { Field, Float, InputType, Int } from "type-graphql";

@InputType()
export class FoodIntakeInput {
  @Field(() => String)
  foodItemId!: string;

  @Field(() => Float)
  quantity!: number;

  @Field(() => String)
  unit!: string;

  @Field(() => String)
  mealType!: string;

  @Field(() => String)
  consumedOn!: string;

  @Field(() => String, { nullable: true })
  consumedTime?: string | null;

  @Field(() => String, { nullable: true })
  notes?: string | null;
}

@InputType()
export class UpdateFoodIntakeInput {
  @Field(() => String, { nullable: true })
  foodItemId?: string | null;

  @Field(() => Float, { nullable: true })
  quantity?: number | null;

  @Field(() => String, { nullable: true })
  unit?: string | null;

  @Field(() => String, { nullable: true })
  mealType?: string | null;

  @Field(() => String, { nullable: true })
  consumedOn?: string | null;

  @Field(() => String, { nullable: true })
  consumedTime?: string | null;

  @Field(() => String, { nullable: true })
  notes?: string | null;
}

@InputType()
export class WaterIntakeInput {
  @Field(() => Int)
  amountMl!: number;

  @Field(() => String)
  consumedOn!: string;

  @Field(() => String, { nullable: true })
  notes?: string | null;
}

@InputType()
export class UpdateWaterIntakeInput {
  @Field(() => Int, { nullable: true })
  amountMl?: number | null;

  @Field(() => String, { nullable: true })
  consumedOn?: string | null;

  @Field(() => String, { nullable: true })
  notes?: string | null;
}

@InputType()
export class WorkoutExerciseInput {
  @Field(() => String)
  exerciseName!: string;

  @Field(() => Int, { nullable: true })
  sets?: number | null;

  @Field(() => Int, { nullable: true })
  reps?: number | null;

  @Field(() => Float, { nullable: true })
  weightKg?: number | null;

  @Field(() => Int, { nullable: true })
  durationMinutes?: number | null;

  @Field(() => Float, { nullable: true })
  distanceKm?: number | null;

  @Field(() => Int, { nullable: true })
  caloriesBurned?: number | null;
}

@InputType()
export class WorkoutSessionInput {
  @Field(() => String)
  name!: string;

  @Field(() => String)
  workoutType!: string;

  @Field(() => String)
  performedOn!: string;

  @Field(() => Int)
  durationMinutes!: number;

  @Field(() => Int, { nullable: true })
  caloriesBurned?: number | null;

  @Field(() => String, { nullable: true })
  intensity?: string | null;

  @Field(() => String, { nullable: true })
  notes?: string | null;

  @Field(() => [WorkoutExerciseInput], { nullable: true })
  exercises?: WorkoutExerciseInput[] | null;
}

@InputType()
export class UpdateWorkoutSessionInput {
  @Field(() => String, { nullable: true })
  name?: string | null;

  @Field(() => String, { nullable: true })
  workoutType?: string | null;

  @Field(() => String, { nullable: true })
  performedOn?: string | null;

  @Field(() => Int, { nullable: true })
  durationMinutes?: number | null;

  @Field(() => Int, { nullable: true })
  caloriesBurned?: number | null;

  @Field(() => String, { nullable: true })
  intensity?: string | null;

  @Field(() => String, { nullable: true })
  notes?: string | null;

  @Field(() => [WorkoutExerciseInput], { nullable: true })
  exercises?: WorkoutExerciseInput[] | null;
}

@InputType()
export class SleepRecordInput {
  @Field(() => String)
  sleepDate!: string;

  @Field(() => String, { nullable: true })
  bedTime?: string | null;

  @Field(() => String, { nullable: true })
  wakeTime?: string | null;

  @Field(() => Int)
  durationMinutes!: number;

  @Field(() => String, { nullable: true })
  quality?: string | null;

  @Field(() => String, { nullable: true })
  notes?: string | null;
}

@InputType()
export class UpdateSleepRecordInput {
  @Field(() => String, { nullable: true })
  sleepDate?: string | null;

  @Field(() => String, { nullable: true })
  bedTime?: string | null;

  @Field(() => String, { nullable: true })
  wakeTime?: string | null;

  @Field(() => Int, { nullable: true })
  durationMinutes?: number | null;

  @Field(() => String, { nullable: true })
  quality?: string | null;

  @Field(() => String, { nullable: true })
  notes?: string | null;
}

@InputType()
export class SportsActivityInput {
  @Field(() => String)
  sportName!: string;

  @Field(() => String)
  activityDate!: string;

  @Field(() => Int)
  durationMinutes!: number;

  @Field(() => String, { nullable: true })
  intensity?: string | null;

  @Field(() => Int, { nullable: true })
  caloriesBurned?: number | null;

  @Field(() => String, { nullable: true })
  location?: string | null;

  @Field(() => String, { nullable: true })
  notes?: string | null;
}

@InputType()
export class UpdateSportsActivityInput {
  @Field(() => String, { nullable: true })
  sportName?: string | null;

  @Field(() => String, { nullable: true })
  activityDate?: string | null;

  @Field(() => Int, { nullable: true })
  durationMinutes?: number | null;

  @Field(() => String, { nullable: true })
  intensity?: string | null;

  @Field(() => Int, { nullable: true })
  caloriesBurned?: number | null;

  @Field(() => String, { nullable: true })
  location?: string | null;

  @Field(() => String, { nullable: true })
  notes?: string | null;
}
