import { useState } from "react";
import dayjs from "dayjs";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Snackbar,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import FitnessCenterOutlinedIcon from "@mui/icons-material/FitnessCenterOutlined";
import RefreshOutlinedIcon from "@mui/icons-material/RefreshOutlined";
import PlaylistAddIcon from "@mui/icons-material/PlaylistAdd";
import { AppHeader } from "../../components/AppHeader";
import {
  addWorkout,
  getTrackingErrorMessage,
  trackingQueryKeys,
} from "../../api/trackingApi";
import {
  getRecommendationErrorMessage,
  recommendWorkout,
} from "../../api/recommendationApi";
import type {
  RecommendedExercise,
  WorkoutRecommendation,
} from "../../types/recommendation";

const formatNumber = (value: number, unit = ""): string =>
  `${Number.isInteger(value) ? value : value.toFixed(1)}${unit ? ` ${unit}` : ""}`;

const formatRest = (seconds: number | null | undefined): string =>
  seconds == null ? "Rest as needed" : `Rest ${seconds}s`;

const ExerciseRow = ({ exercise }: { exercise: RecommendedExercise }) => (
  <Box sx={{ py: 1.25 }}>
    <Stack
      direction={{ xs: "column", sm: "row" }}
      spacing={0.5}
      sx={{ justifyContent: "space-between" }}
    >
      <Typography sx={{ fontWeight: 700 }} variant="body2">
        {exercise.name}
      </Typography>
      <Typography color="text.secondary" variant="body2">
        {[
          exercise.sets != null && exercise.reps != null
            ? `${exercise.sets} × ${exercise.reps}`
            : exercise.sets != null
              ? `${exercise.sets} sets`
              : null,
          exercise.weightKg != null ? `${formatNumber(exercise.weightKg, "kg")}` : null,
          exercise.durationMinutes != null
            ? formatNumber(exercise.durationMinutes, "min")
            : null,
          formatRest(exercise.restSeconds),
        ]
          .filter(Boolean)
          .join(" · ")}
      </Typography>
    </Stack>
    {exercise.notes && (
      <Typography color="text.secondary" sx={{ mt: 0.5 }} variant="caption">
        {exercise.notes}
      </Typography>
    )}
  </Box>
);

const WorkoutRecommendationsPage = () => {
  const queryClient = useQueryClient();
  const [request, setRequest] = useState("Suggest today's workout");
  const [feedback, setFeedback] = useState("");
  const [recommendation, setRecommendation] = useState<WorkoutRecommendation | null>(null);
  const [previousSummary, setPreviousSummary] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [snackbar, setSnackbar] = useState<string | null>(null);

  const recommendationMutation = useMutation({
    mutationFn: (feedbackText: string | null) =>
      recommendWorkout({
        request: request.trim(),
        feedback: feedbackText,
        previousRecommendation: previousSummary,
      }),
    onSuccess: (data) => {
      setRecommendation(data);
      setPreviousSummary(
        `${data.workoutName} (${data.exercises.map((exercise) => exercise.name).join(", ")})`,
      );
      setFeedback("");
      setError(null);
    },
    onError: (mutationError: unknown) => {
      setError(getRecommendationErrorMessage(mutationError));
    },
  });

  const addMutation = useMutation({
    mutationFn: async () => {
      if (!recommendation) {
        throw new Error("No recommendation to add");
      }

      const today = dayjs().format("YYYY-MM-DD");
      const result = await addWorkout({
        name: recommendation.workoutName,
        workoutType: recommendation.workoutType,
        performedOn: today,
        durationMinutes: recommendation.estimatedDurationMinutes,
        intensity: recommendation.intensity,
        notes: `From AI recommendation. ${recommendation.reason}`.slice(0, 2000),
        exercises: recommendation.exercises.map((exercise) => ({
          exerciseName: exercise.name,
          sets: exercise.sets,
          reps: exercise.reps,
          weightKg: exercise.weightKg,
          durationMinutes: exercise.durationMinutes,
        })),
      });

      if (!result.success) {
        throw new Error(result.message);
      }

      return today;
    },
    onSuccess: async (date) => {
      await queryClient.invalidateQueries({
        queryKey: trackingQueryKeys.daily(date),
      });
      setConfirmOpen(false);
      setSnackbar("Workout added to today's tracking");
    },
    onError: (mutationError: unknown) => {
      setError(getTrackingErrorMessage(mutationError));
      setConfirmOpen(false);
    },
  });

  const handleRecommend = (): void => {
    if (!request.trim()) {
      setError("Describe the workout you want");
      return;
    }

    setError(null);
    recommendationMutation.mutate(null);
  };

  const handleSuggestAnother = (): void => {
    setError(null);
    recommendationMutation.mutate(
      feedback.trim() || "Please suggest a different workout.",
    );
  };

  return (
    <>
      <AppHeader />
      <Box sx={{ bgcolor: "background.default", minHeight: "100vh", py: { xs: 3, sm: 5 } }}>
        <Container maxWidth="lg">
          <Stack spacing={3}>
            <Card elevation={0} sx={{ borderRadius: 3 }}>
              <CardContent sx={{ p: { xs: 2.5, sm: 4 } }}>
                <Stack spacing={2}>
                  <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
                    <Box sx={{ color: "primary.main" }}>
                      <FitnessCenterOutlinedIcon />
                    </Box>
                    <Box>
                      <Typography sx={{ fontWeight: 800 }} variant="h5">
                        Workout recommendations
                      </Typography>
                      <Typography color="text.secondary" variant="body2">
                        Uses your goal, equipment, schedule, recent training, recovery and recorded
                        exercise restrictions.
                      </Typography>
                    </Box>
                  </Stack>
                  {error && <Alert severity="error">{error}</Alert>}
                  <TextField
                    fullWidth
                    label="What do you need?"
                    multiline
                    onChange={(event) => setRequest(event.target.value)}
                    placeholder="e.g. I only have 30 minutes today and want a home workout"
                    rows={2}
                    value={request}
                  />
                  <Stack direction="row" spacing={1.5} sx={{ justifyContent: "flex-end" }}>
                    <Button
                      disabled={recommendationMutation.isPending}
                      onClick={handleRecommend}
                      startIcon={
                        recommendationMutation.isPending ? (
                          <CircularProgress color="inherit" size={16} />
                        ) : (
                          <FitnessCenterOutlinedIcon />
                        )
                      }
                      variant="contained"
                    >
                      {recommendationMutation.isPending ? "Thinking..." : "Get recommendation"}
                    </Button>
                  </Stack>
                </Stack>
              </CardContent>
            </Card>

            {recommendationMutation.isPending && (
              <Card elevation={0} sx={{ borderRadius: 3, p: 4 }}>
                <Stack direction="row" spacing={2} sx={{ alignItems: "center" }}>
                  <CircularProgress size={22} />
                  <Typography color="text.secondary">
                    Reviewing your goals, recovery and exercise restrictions...
                  </Typography>
                </Stack>
              </Card>
            )}

            {recommendation && (
              <Card elevation={0} sx={{ borderRadius: 3 }}>
                <CardContent sx={{ p: { xs: 2.5, sm: 4 } }}>
                  <Stack spacing={2.5}>
                    <Stack
                      direction={{ xs: "column", sm: "row" }}
                      spacing={1}
                      sx={{ justifyContent: "space-between", alignItems: { sm: "center" } }}
                    >
                      <Box>
                        <Typography sx={{ fontWeight: 800 }} variant="h5">
                          {recommendation.workoutName}
                        </Typography>
                        <Stack direction="row" spacing={1} sx={{ mt: 1, flexWrap: "wrap" }}>
                          <Chip label={recommendation.workoutType.replace(/_/g, " ")} size="small" />
                          <Chip
                            label={`${recommendation.intensity} intensity`}
                            size="small"
                            variant="outlined"
                          />
                          <Chip
                            label={`${recommendation.estimatedDurationMinutes} min`}
                            size="small"
                            variant="outlined"
                          />
                        </Stack>
                      </Box>
                      <Stack direction="row" spacing={1}>
                        <Button
                          disabled={recommendationMutation.isPending}
                          onClick={handleSuggestAnother}
                          startIcon={<RefreshOutlinedIcon />}
                          variant="outlined"
                        >
                          Suggest another
                        </Button>
                        <Button
                          onClick={() => setConfirmOpen(true)}
                          startIcon={<PlaylistAddIcon />}
                          variant="contained"
                        >
                          Add to workout log
                        </Button>
                      </Stack>
                    </Stack>

                    <Typography color="text.secondary" variant="body2">
                      {recommendation.reason}
                    </Typography>

                    <Divider />

                    <Box>
                      <Typography sx={{ fontWeight: 700, mb: 1 }} variant="h6">
                        Exercises
                      </Typography>
                      <Stack divider={<Divider flexItem />}>
                        {recommendation.exercises.map((exercise, index) => (
                          <ExerciseRow
                            exercise={exercise}
                            key={`${exercise.name}-${index}`}
                          />
                        ))}
                      </Stack>
                    </Box>

                    {recommendation.precautions.length > 0 && (
                      <Alert severity="warning">
                        <Stack spacing={0.5}>
                          {recommendation.precautions.map((precaution, index) => (
                            <Typography key={`${precaution}-${index}`} variant="body2">
                              {precaution}
                            </Typography>
                          ))}
                        </Stack>
                      </Alert>
                    )}

                    <Divider />

                    <Stack spacing={1.5}>
                      <Typography sx={{ fontWeight: 700 }} variant="subtitle1">
                        Not happy with this workout?
                      </Typography>
                      <TextField
                        fullWidth
                        label="Feedback"
                        multiline
                        onChange={(event) => setFeedback(event.target.value)}
                        placeholder="e.g. I don't want to do squats today. Suggest an alternative."
                        rows={2}
                        value={feedback}
                      />
                      <Stack direction="row" sx={{ justifyContent: "flex-end" }}>
                        <Button
                          disabled={recommendationMutation.isPending}
                          onClick={handleSuggestAnother}
                          startIcon={<RefreshOutlinedIcon />}
                          variant="contained"
                        >
                          Generate alternative
                        </Button>
                      </Stack>
                    </Stack>
                  </Stack>
                </CardContent>
              </Card>
            )}
          </Stack>
        </Container>
      </Box>

      <Dialog fullWidth maxWidth="sm" onClose={() => setConfirmOpen(false)} open={confirmOpen}>
        <DialogTitle sx={{ fontWeight: 800 }}>Add workout to tracking?</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2}>
            <Typography variant="body2">
              This will save {recommendation?.workoutName} as a completed workout for today with{" "}
              {recommendation?.estimatedDurationMinutes ?? 0} minutes and{" "}
              {recommendation?.exercises.length ?? 0} exercises.
            </Typography>
            <Stack spacing={1}>
              {recommendation?.exercises.map((exercise, index) => (
                <Stack
                  direction="row"
                  key={`${exercise.name}-confirm-${index}`}
                  spacing={1}
                  sx={{ justifyContent: "space-between" }}
                >
                  <Typography variant="body2">{exercise.name}</Typography>
                  <Typography color="text.secondary" variant="body2">
                    {exercise.sets != null && exercise.reps != null
                      ? `${exercise.sets} × ${exercise.reps}`
                      : exercise.durationMinutes != null
                        ? `${exercise.durationMinutes} min`
                        : ""}
                  </Typography>
                </Stack>
              ))}
            </Stack>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button disabled={addMutation.isPending} onClick={() => setConfirmOpen(false)}>
            Cancel
          </Button>
          <Button
            disabled={addMutation.isPending}
            onClick={() => addMutation.mutate()}
            startIcon={
              addMutation.isPending ? <CircularProgress color="inherit" size={16} /> : undefined
            }
            variant="contained"
          >
            {addMutation.isPending ? "Adding..." : "Confirm and add"}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        autoHideDuration={4000}
        message={snackbar}
        onClose={() => setSnackbar(null)}
        open={Boolean(snackbar)}
      />
    </>
  );
};

export default WorkoutRecommendationsPage;
