import { MoreThanOrEqual } from "typeorm";
import { database } from "../../database";
import SleepRecord from "../../Model/SleepRecord";
import SportsActivity from "../../Model/SportsActivity";
import WorkoutSession from "../../Model/WorkoutSession";
import ProfileService from "../../Service/ProfileService";
import TrackingService from "../../Service/TrackingService";
import { foodCatalog } from "../../Nutrition/foodCatalog";

const pad = (value: number): string => String(value).padStart(2, "0");

const toDateString = (date: Date): string =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

const daysAgo = (days: number): string => {
  const date = new Date();

  date.setDate(date.getDate() - days);

  return toDateString(date);
};

const todayString = (): string => toDateString(new Date());

export const calculateAge = (dateOfBirth: string): number => {
  const birthDate = new Date(`${dateOfBirth}T00:00:00`);
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDifference = today.getMonth() - birthDate.getMonth();

  if (
    monthDifference < 0 ||
    (monthDifference === 0 && today.getDate() < birthDate.getDate())
  ) {
    age -= 1;
  }

  return age;
};

const uniqueStrings = (values: Array<string | null | undefined>): string[] =>
  [...new Set(values.filter((value): value is string => Boolean(value)))];

const loadProfile = async (userId: string) => {
  const profileService = new ProfileService();
  const profile = await profileService.getMyProfile(userId);

  if (!profile) {
    throw new Error("User profile not found");
  }

  return profile;
};

export const buildFoodContext = async (userId: string) => {
  const profile = await loadProfile(userId);
  const trackingService = new TrackingService();
  const daily = await trackingService.getDailyTracking(userId, todayString());
  const foodPreferences = profile.foodPreferences;

  const avoidTerms = uniqueStrings([
    ...profile.allergies.map((allergy) => allergy.allergyName),
    ...(foodPreferences?.foodAllergies ?? []),
    foodPreferences?.otherFoodAllergy ?? null,
    ...(foodPreferences?.foodIntolerances ?? []),
    foodPreferences?.otherFoodIntolerance ?? null,
    ...(foodPreferences?.dislikedFoods ?? []),
  ]);

  const intakeTotals = daily.foodIntakes.reduce(
    (totals, item) => ({
      calories: totals.calories + item.calories,
      proteinG: totals.proteinG + (item.proteinG ?? 0),
      carbsG: totals.carbsG + (item.carbsG ?? 0),
      fatG: totals.fatG + (item.fatG ?? 0),
      fiberG: totals.fiberG + (item.fiberG ?? 0),
    }),
    { calories: 0, proteinG: 0, carbsG: 0, fatG: 0, fiberG: 0 },
  );

  return {
    date: daily.date,
    user: {
      name: profile.user.name,
      age: profile.profile ? calculateAge(profile.profile.dateOfBirth) : null,
      gender: profile.profile?.gender ?? null,
      heightCm: profile.profile?.heightCm ?? null,
      activityLevel: profile.profile?.activityLevel ?? null,
    },
    fitnessGoal: profile.fitnessGoal,
    latestBodyMeasurement: profile.latestBodyMeasurement,
    latestBodyComposition: profile.latestBodyComposition,
    foodPreferences,
    eatingHabits: profile.eatingHabits,
    foodAvailability: profile.foodAvailability,
    allergies: profile.allergies.map((allergy) => ({
      name: allergy.allergyName,
      type: allergy.allergyType,
      severity: allergy.severity,
    })),
    medicalConditions: profile.medicalHistories
      .filter((history) => history.isActive)
      .map((history) => ({
        name: history.conditionName,
        doctorAdvice: history.doctorAdvice,
      })),
    medications: profile.medications.map((medication) => ({
      name: medication.medicineName,
      reason: medication.reasonForTaking,
      doctorPrescribed: medication.doctorPrescribed,
    })),
    exerciseRestrictions: profile.exerciseRestrictions,
    avoidTerms,
    dailyIntake: {
      totals: intakeTotals,
      items: daily.foodIntakes.map((item) => ({
        name: item.foodName,
        mealType: item.mealType,
        quantity: item.quantity,
        unit: item.unit,
        calories: item.calories,
        proteinG: item.proteinG,
        carbsG: item.carbsG,
        fatG: item.fatG,
        fiberG: item.fiberG,
      })),
    },
    catalog: foodCatalog.map((catalogItem) => ({
      id: catalogItem.id,
      name: catalogItem.name,
      preparation: catalogItem.preparation,
      category: catalogItem.category,
      units: catalogItem.units.map((unit) => unit.unit),
    })),
  };
};

export const buildWorkoutContext = async (userId: string) => {
  const profile = await loadProfile(userId);
  const fromDate = daysAgo(14);
  const recoveryFromDate = daysAgo(7);

  const [workouts, sleepRecords, sportsActivities] = await Promise.all([
    database.getRepository(WorkoutSession).find({
      where: { userId, performedOn: MoreThanOrEqual(fromDate) },
      relations: { exercises: true },
      order: { performedOn: "DESC" },
      take: 12,
    }),
    database.getRepository(SleepRecord).find({
      where: { userId, sleepDate: MoreThanOrEqual(recoveryFromDate) },
      order: { sleepDate: "DESC" },
      take: 7,
    }),
    database.getRepository(SportsActivity).find({
      where: { userId, activityDate: MoreThanOrEqual(recoveryFromDate) },
      order: { activityDate: "DESC" },
      take: 10,
    }),
  ]);

  return {
    today: todayString(),
    user: {
      name: profile.user.name,
      age: profile.profile ? calculateAge(profile.profile.dateOfBirth) : null,
      gender: profile.profile?.gender ?? null,
      heightCm: profile.profile?.heightCm ?? null,
      activityLevel: profile.profile?.activityLevel ?? null,
    },
    fitnessGoal: profile.fitnessGoal,
    latestBodyMeasurement: profile.latestBodyMeasurement,
    latestBodyComposition: profile.latestBodyComposition,
    workoutPreferences: profile.workoutPreferences,
    workoutSchedule: profile.workoutSchedule,
    exerciseRestrictions: profile.exerciseRestrictions,
    medicalConditions: profile.medicalHistories
      .filter((history) => history.isActive)
      .map((history) => ({
        name: history.conditionName,
        doctorAdvice: history.doctorAdvice,
      })),
    recentWorkouts: workouts.map((workout) => ({
      date: workout.performedOn,
      name: workout.name,
      type: workout.workoutType,
      durationMinutes: workout.durationMinutes,
      intensity: workout.intensity,
      exercises: [...(workout.exercises ?? [])]
        .sort((a, b) => a.orderIndex - b.orderIndex)
        .map((exercise) => ({
          name: exercise.exerciseName,
          sets: exercise.sets,
          reps: exercise.reps,
          weightKg: exercise.weightKg == null ? null : Number(exercise.weightKg),
          durationMinutes: exercise.durationMinutes,
        })),
    })),
    recovery: {
      sleep: sleepRecords.map((record) => ({
        date: record.sleepDate,
        durationMinutes: record.durationMinutes,
        quality: record.quality,
      })),
      sportsActivities: sportsActivities.map((activity) => ({
        date: activity.activityDate,
        sportName: activity.sportName,
        durationMinutes: activity.durationMinutes,
        intensity: activity.intensity,
      })),
    },
  };
};
