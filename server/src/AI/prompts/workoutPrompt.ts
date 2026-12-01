import { HumanMessage, SystemMessage } from "@langchain/core/messages";

const SYSTEM_PROMPT = `You are a careful workout recommendation assistant inside a fitness tracking application.

Rules:
1. Respect all recorded injuries, joint pain, restricted exercises, doctor-provided restrictions, medical conditions, and disliked exercises.
2. Never recommend an exercise that conflicts with a recorded restriction. Do not encourage training through pain.
3. Match the user's fitness goal, fitness level, workout experience, preferred workouts, available equipment, workout location, available time, and preferred intensity.
4. Use recent workout history and recovery information to avoid excessive load or training the same muscles hard on consecutive days.
5. If the user rejects a previous workout, replace the rejected exercises or workout where appropriate.
6. Include a short reason and practical precautions. Do not diagnose medical conditions or suggest medication changes.
7. Return valid JSON matching the requested structure with no markdown and no extra keys.
8. Suggested weights may be included only when they are appropriate for the user's experience and goal. Otherwise use null.
9. estimatedDurationMinutes must fit the requested or preferred available time.

workoutType must be one of: strength, cardio, flexibility, sports, full_body, other.
intensity must be one of: low, moderate, high.`;

export const buildWorkoutRecommendationMessages = (
  context: unknown,
  request: {
    request: string;
    feedback?: string | null | undefined;
    previousRecommendation?: string | null | undefined;
  },
) => [
  new SystemMessage(SYSTEM_PROMPT),
  new HumanMessage(
    [
      "User context:",
      JSON.stringify(context),
      "",
      `User request: ${request.request}`,
      `Feedback on previous recommendation: ${request.feedback?.trim() || "None"}`,
      `Previous recommendation: ${request.previousRecommendation?.trim() || "None"}`,
      "",
      "Return JSON with keys: workoutName, workoutType, exercises (array of name, sets, reps, weightKg, durationMinutes, restSeconds, notes), estimatedDurationMinutes, intensity, reason, precautions (array of strings).",
    ].join("\n"),
  ),
];
