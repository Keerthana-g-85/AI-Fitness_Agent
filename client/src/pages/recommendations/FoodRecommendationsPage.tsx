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
import RestaurantOutlinedIcon from "@mui/icons-material/RestaurantOutlined";
import RefreshOutlinedIcon from "@mui/icons-material/RefreshOutlined";
import PlaylistAddIcon from "@mui/icons-material/PlaylistAdd";
import { AppHeader } from "../../components/AppHeader";
import {
  addFoodIntake,
  getTrackingErrorMessage,
  trackingQueryKeys,
} from "../../api/trackingApi";
import {
  getRecommendationErrorMessage,
  recommendFood,
} from "../../api/recommendationApi";
import type {
  FoodRecommendation,
  RecommendedIngredient,
} from "../../types/recommendation";
import { formatMealType } from "../../types/tracking";

const formatNumber = (value: number, unit = ""): string =>
  `${Number.isInteger(value) ? value : value.toFixed(1)}${unit ? ` ${unit}` : ""}`;

const summarizeRecommendation = (recommendation: FoodRecommendation): string =>
  `${recommendation.mealName} (${recommendation.ingredients
    .map((ingredient) => ingredient.name)
    .join(", ")})`;

const IngredientRow = ({ ingredient }: { ingredient: RecommendedIngredient }) => (
  <Stack
    direction={{ xs: "column", sm: "row" }}
    spacing={1}
    sx={{
      justifyContent: "space-between",
      alignItems: { xs: "flex-start", sm: "center" },
      py: 1,
    }}
  >
    <Box>
      <Stack direction="row" spacing={1} sx={{ alignItems: "center", flexWrap: "wrap" }}>
        <Typography sx={{ fontWeight: 700 }} variant="body2">
          {ingredient.name}
        </Typography>
        <Chip
          color={ingredient.matched ? "success" : "warning"}
          label={ingredient.matched ? "Catalog match" : "Not matched"}
          size="small"
          variant="outlined"
        />
      </Stack>
      <Typography color="text.secondary" variant="caption">
        {formatNumber(ingredient.quantity)} {ingredient.unit}
        {ingredient.matched
          ? ` · ${formatNumber(ingredient.calories ?? 0, "kcal")} · Protein ${formatNumber(
              ingredient.proteinG ?? 0,
              "g",
            )} · Carbs ${formatNumber(ingredient.carbsG ?? 0, "g")} · Fat ${formatNumber(
              ingredient.fatG ?? 0,
              "g",
            )} · Fibre ${formatNumber(ingredient.fiberG ?? 0, "g")}`
          : " · Nutrition unavailable for this ingredient"}
      </Typography>
    </Box>
  </Stack>
);

const FoodRecommendationsPage = () => {
  const queryClient = useQueryClient();
  const [request, setRequest] = useState("Suggest a healthy meal for today");
  const [feedback, setFeedback] = useState("");
  const [recommendation, setRecommendation] = useState<FoodRecommendation | null>(null);
  const [previousSummary, setPreviousSummary] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [snackbar, setSnackbar] = useState<string | null>(null);

  const recommendationMutation = useMutation({
    mutationFn: (feedbackText: string | null) =>
      recommendFood({
        request: request.trim(),
        feedback: feedbackText,
        previousRecommendation: previousSummary,
      }),
    onSuccess: (data) => {
      setRecommendation(data);
      setPreviousSummary(summarizeRecommendation(data));
      setFeedback("");
      setError(null);
    },
    onError: (mutationError: unknown) => {
      setError(getRecommendationErrorMessage(mutationError));
    },
  });

  const matchedIngredients =
    recommendation?.ingredients.filter(
      (ingredient) => ingredient.matched && ingredient.foodItemId,
    ) ?? [];

  const addMutation = useMutation({
    mutationFn: async () => {
      if (!recommendation) {
        throw new Error("No recommendation to add");
      }

      const today = dayjs().format("YYYY-MM-DD");
      const time = dayjs().format("HH:mm");

      for (const ingredient of matchedIngredients) {
        if (!ingredient.foodItemId) {
          continue;
        }

        const result = await addFoodIntake({
          foodItemId: ingredient.foodItemId,
          quantity: ingredient.quantity,
          unit: ingredient.unit,
          mealType: recommendation.mealType,
          consumedOn: today,
          consumedTime: time,
          notes: `From AI recommendation: ${recommendation.mealName}`,
        });

        if (!result.success) {
          throw new Error(result.message);
        }
      }

      return { count: matchedIngredients.length, date: today };
    },
    onSuccess: async ({ count, date }) => {
      await queryClient.invalidateQueries({
        queryKey: trackingQueryKeys.daily(date),
      });
      setConfirmOpen(false);
      setSnackbar(`Added ${count} ingredient${count === 1 ? "" : "s"} to today's food log`);
    },
    onError: (mutationError: unknown) => {
      setError(getTrackingErrorMessage(mutationError));
      setConfirmOpen(false);
    },
  });

  const handleRecommend = (): void => {
    if (!request.trim()) {
      setError("Describe what kind of meal you want");
      return;
    }

    setError(null);
    recommendationMutation.mutate(null);
  };

  const handleSuggestAnother = (): void => {
    setError(null);
    recommendationMutation.mutate(
      feedback.trim() || "Please suggest a different meal.",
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
                      <RestaurantOutlinedIcon />
                    </Box>
                    <Box>
                      <Typography sx={{ fontWeight: 800 }} variant="h5">
                        Food recommendations
                      </Typography>
                      <Typography color="text.secondary" variant="body2">
                        Uses your preferences, allergies, available ingredients, goal and today's
                        intake. Nutrition is calculated deterministically by the server.
                      </Typography>
                    </Box>
                  </Stack>
                  {error && <Alert severity="error">{error}</Alert>}
                  <TextField
                    fullWidth
                    label="What do you need?"
                    multiline
                    onChange={(event) => setRequest(event.target.value)}
                    placeholder="e.g. Suggest breakfast for tomorrow using oats, eggs and banana"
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
                          <RestaurantOutlinedIcon />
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
                    Reviewing your preferences and recent intake...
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
                          {recommendation.mealName}
                        </Typography>
                        <Stack direction="row" spacing={1} sx={{ mt: 1, flexWrap: "wrap" }}>
                          <Chip
                            label={formatMealType(recommendation.mealType)}
                            size="small"
                          />
                          <Chip
                            color="warning"
                            label="Estimated nutrition"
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
                          disabled={matchedIngredients.length === 0}
                          onClick={() => setConfirmOpen(true)}
                          startIcon={<PlaylistAddIcon />}
                          variant="contained"
                        >
                          Add to food log
                        </Button>
                      </Stack>
                    </Stack>

                    <Typography color="text.secondary" variant="body2">
                      {recommendation.reason}
                    </Typography>

                    <Box
                      sx={{
                        display: "grid",
                        gridTemplateColumns: { xs: "repeat(2, 1fr)", sm: "repeat(5, 1fr)" },
                        gap: 2,
                      }}
                    >
                      {[
                        { label: "Calories", value: formatNumber(recommendation.totalCalories, "kcal") },
                        { label: "Protein", value: formatNumber(recommendation.totalProteinG, "g") },
                        { label: "Carbs", value: formatNumber(recommendation.totalCarbsG, "g") },
                        { label: "Fat", value: formatNumber(recommendation.totalFatG, "g") },
                        { label: "Fibre", value: formatNumber(recommendation.totalFiberG, "g") },
                      ].map((item) => (
                        <Box key={item.label}>
                          <Typography color="text.secondary" variant="caption">
                            {item.label}
                          </Typography>
                          <Typography sx={{ fontWeight: 800 }}>{item.value}</Typography>
                        </Box>
                      ))}
                    </Box>

                    <Divider />

                    <Box>
                      <Typography sx={{ fontWeight: 700, mb: 1 }} variant="h6">
                        Ingredients
                      </Typography>
                      <Stack divider={<Divider flexItem />}>
                        {recommendation.ingredients.map((ingredient, index) => (
                          <IngredientRow
                            ingredient={ingredient}
                            key={`${ingredient.name}-${index}`}
                          />
                        ))}
                      </Stack>
                    </Box>

                    <Box>
                      <Typography sx={{ fontWeight: 700, mb: 1 }} variant="h6">
                        Preparation
                      </Typography>
                      <Stack component="ol" spacing={0.75} sx={{ pl: 2.5, m: 0 }}>
                        {recommendation.preparation.map((step, index) => (
                          <Typography component="li" key={`${step}-${index}`} variant="body2">
                            {step}
                          </Typography>
                        ))}
                      </Stack>
                    </Box>

                    {recommendation.cautions.length > 0 && (
                      <Alert severity="warning">
                        <Stack spacing={0.5}>
                          {recommendation.cautions.map((caution, index) => (
                            <Typography key={`${caution}-${index}`} variant="body2">
                              {caution}
                            </Typography>
                          ))}
                        </Stack>
                      </Alert>
                    )}

                    <Typography color="text.secondary" variant="caption">
                      {recommendation.nutritionNote}
                    </Typography>

                    <Divider />

                    <Stack spacing={1.5}>
                      <Typography sx={{ fontWeight: 700 }} variant="subtitle1">
                        Not happy with this recommendation?
                      </Typography>
                      <TextField
                        fullWidth
                        label="Feedback"
                        multiline
                        onChange={(event) => setFeedback(event.target.value)}
                        placeholder="e.g. I don't like oats. Suggest something with eggs."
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
        <DialogTitle sx={{ fontWeight: 800 }}>Add meal to food log?</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2}>
            <Typography variant="body2">
              This will add {matchedIngredients.length} matched ingredient
              {matchedIngredients.length === 1 ? "" : "s"} to today's food intake with the
              calculated nutrition values.
            </Typography>
            <Stack spacing={1}>
              {recommendation?.ingredients.map((ingredient, index) => (
                <Stack
                  direction="row"
                  key={`${ingredient.name}-confirm-${index}`}
                  spacing={1}
                  sx={{ justifyContent: "space-between" }}
                >
                  <Typography variant="body2">{ingredient.name}</Typography>
                  <Typography color="text.secondary" variant="body2">
                    {formatNumber(ingredient.quantity)} {ingredient.unit}
                  </Typography>
                </Stack>
              ))}
            </Stack>
            {recommendation && matchedIngredients.length < recommendation.ingredients.length && (
              <Alert severity="warning">
                Ingredients without a catalog match will not be added because their nutrition
                cannot be calculated.
              </Alert>
            )}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button disabled={addMutation.isPending} onClick={() => setConfirmOpen(false)}>
            Cancel
          </Button>
          <Button
            disabled={addMutation.isPending || matchedIngredients.length === 0}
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

export default FoodRecommendationsPage;
