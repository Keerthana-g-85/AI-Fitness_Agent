import { createOllamaModel } from "../config/ollama";
import { buildWorkoutRecommendationMessages } from "../prompts/workoutPrompt";
import { buildWorkoutContext } from "../tools/userContext";
import {
  RecommendationError,
  WORKOUT_INTENSITIES,
  WORKOUT_RECOMMENDATION_SCHEMA,
  WORKOUT_TYPES,
} from "../types/recommendationTypes";

export interface WorkoutRecommendationExerciseResult {
  name: string;
  sets: number | null;
  reps: number | null;
  weightKg: number | null;
  durationMinutes: number | null;
  restSeconds: number | null;
  notes: string | null;
}

export interface WorkoutRecommendationResult {
  workoutName: string;
  workoutType: string;
  exercises: WorkoutRecommendationExerciseResult[];
  estimatedDurationMinutes: number;
  intensity: string;
  reason: string;
  precautions: string[];
}

const normalize = (value: string): string =>
  value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

const uniqueStrings = (values: string[]): string[] => [
  ...new Set(values.map((value) => value.trim()).filter(Boolean)),
];

const splitRestrictionTerms = (value: string | null | undefined): string[] => {
  if (!value) {
    return [];
  }

  return value
    .split(/[,;\n/]|\band\b/gi)
    .map((part) =>
      part
        .replace(/^(avoid|no|do not|don't|restricted from|not allowed)\s+/i, "")
        .trim(),
    )
    .filter((part) => part.length >= 3);
};

const normalizeWorkoutType = (value: string): string => {
  const normalized = normalize(value).replace(/ /g, "_");

  return (WORKOUT_TYPES as readonly string[]).includes(normalized)
    ? normalized
    : "other";
};

const normalizeIntensity = (value: string): string => {
  const normalized = normalize(value).replace(/ /g, "_");

  return (WORKOUT_INTENSITIES as readonly string[]).includes(normalized)
    ? normalized
    : "moderate";
};

const round = (value: number): number =>
  Math.round((value + Number.EPSILON) * 100) / 100;

export default class WorkoutRecommendationService {
  async recommend(
    userId: string,
    request: {
      request: string;
      feedback?: string | null | undefined;
      previousRecommendation?: string | null | undefined;
    },
  ): Promise<WorkoutRecommendationResult> {
    const context = await buildWorkoutContext(userId);
    const messages = buildWorkoutRecommendationMessages(context, request);
    const model = createOllamaModel().withStructuredOutput(
      WORKOUT_RECOMMENDATION_SCHEMA,
      { name: "WorkoutRecommendation" },
    );

    let raw;

    try {
      raw = await model.invoke(messages);
    } catch (error) {
      console.error("Workout recommendation model failed:", error);
      throw new RecommendationError(
        "Unable to generate a workout recommendation. Make sure Ollama is running and the configured model is available.",
      );
    }

    const restrictions = context.exerciseRestrictions;
    const restrictionTerms = uniqueStrings([
      ...splitRestrictionTerms(restrictions?.restrictedExercises),
      ...splitRestrictionTerms(restrictions?.doctorExerciseRestrictions),
      ...splitRestrictionTerms(restrictions?.dislikedExercises),
    ]).flatMap((term) => {
      const withoutPlural = term.replace(/s$/i, "");
      const variants = new Set<string>([normalize(term)]);

      if (withoutPlural.length >= 3) {
        variants.add(normalize(withoutPlural));
      }

      const words = normalize(term).split(" ");

      if (words.length > 1) {
        for (const word of words) {
          if (word.length >= 4) {
            variants.add(word);
            variants.add(word.replace(/s$/i, ""));
          }
        }
      }

      return [...variants].filter((variant) => variant.length >= 3);
    });

    const precautions = [...(raw.precautions ?? [])];
    const exercises: WorkoutRecommendationExerciseResult[] = [];

    for (const exercise of raw.exercises) {
      const exerciseName = normalize(exercise.name);
      const blockedBy = restrictionTerms.find((term) =>
        exerciseName.includes(term),
      );

      if (blockedBy) {
        precautions.push(
          `Removed ${exercise.name} because it conflicts with your recorded restriction (${blockedBy}).`,
        );
        continue;
      }

      exercises.push({
        name: exercise.name,
        sets: exercise.sets ?? null,
        reps: exercise.reps ?? null,
        weightKg: exercise.weightKg == null ? null : round(exercise.weightKg),
        durationMinutes: exercise.durationMinutes ?? null,
        restSeconds: exercise.restSeconds ?? null,
        notes: exercise.notes ?? null,
      });
    }

    if (exercises.length === 0) {
      throw new RecommendationError(
        "The generated workout conflicted with your recorded exercise restrictions. Please try again with different preferences.",
      );
    }

    if (restrictions?.experiencesJointPain) {
      precautions.push(
        "You reported joint pain. Use pain-free ranges of motion and avoid high-impact or heavily loaded positions that aggravate it.",
      );
    }

    if (
      restrictions?.restrictedExercises ||
      restrictions?.doctorExerciseRestrictions ||
      restrictions?.currentInjuries
    ) {
      precautions.push(
        "Follow your recorded injury and doctor-provided exercise restrictions. Seek professional advice before training an injured area.",
      );
    }

    precautions.push(
      "Stop immediately if you feel sharp pain, dizziness, or unusual shortness of breath.",
    );

    return {
      workoutName: raw.workoutName,
      workoutType: normalizeWorkoutType(raw.workoutType),
      exercises,
      estimatedDurationMinutes: raw.estimatedDurationMinutes,
      intensity: normalizeIntensity(raw.intensity),
      reason: raw.reason,
      precautions: uniqueStrings(precautions),
    };
  }
}
