import { z } from "zod";

export const FOOD_RECOMMENDATION_SCHEMA = z.object({
  mealName: z.string().min(1),
  mealType: z.string().min(1),
  ingredients: z
    .array(
      z.object({
        foodItemId: z.string().default(""),
        name: z.string().min(1),
        quantity: z.number().positive(),
        unit: z.string().min(1),
      }),
    )
    .min(1),
  preparation: z.array(z.string()).default([]),
  reason: z.string().min(1),
  cautions: z.array(z.string()).default([]),
});

export const WORKOUT_RECOMMENDATION_SCHEMA = z.object({
  workoutName: z.string().min(1),
  workoutType: z.string().min(1),
  exercises: z
    .array(
      z.object({
        name: z.string().min(1),
        sets: z.number().int().positive().nullable().optional(),
        reps: z.number().int().positive().nullable().optional(),
        weightKg: z.number().nonnegative().nullable().optional(),
        durationMinutes: z.number().int().positive().nullable().optional(),
        restSeconds: z.number().int().nonnegative().nullable().optional(),
        notes: z.string().nullable().optional(),
      }),
    )
    .min(1),
  estimatedDurationMinutes: z.number().int().positive(),
  intensity: z.string().min(1),
  reason: z.string().min(1),
  precautions: z.array(z.string()).default([]),
});

export type RawFoodRecommendation = z.infer<typeof FOOD_RECOMMENDATION_SCHEMA>;
export type RawWorkoutRecommendation = z.infer<
  typeof WORKOUT_RECOMMENDATION_SCHEMA
>;

export class RecommendationError extends Error {}

export const FOOD_MEAL_TYPES = [
  "breakfast",
  "morning_snack",
  "lunch",
  "evening_snack",
  "dinner",
  "other",
] as const;

export const WORKOUT_TYPES = [
  "strength",
  "cardio",
  "flexibility",
  "sports",
  "full_body",
  "other",
] as const;

export const WORKOUT_INTENSITIES = ["low", "moderate", "high"] as const;
