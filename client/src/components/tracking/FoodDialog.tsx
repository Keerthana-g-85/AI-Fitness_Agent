import { useDeferredValue, useEffect, useState } from "react";
import dayjs from "dayjs";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { DateField } from "../onboarding/DateField";
import { NumberField } from "../onboarding/NumberField";
import { TimeField } from "../onboarding/TimeField";
import {
  addFoodIntake,
  getTrackingErrorMessage,
  trackingQueryKeys,
  updateFoodIntake,
} from "../../api/trackingApi";
import {
  getFoodCatalog,
  getFoodNutritionPreview,
  getRecommendationErrorMessage,
  recommendationQueryKeys,
} from "../../api/recommendationApi";
import type { FoodIntake } from "../../types/tracking";
import { MEAL_TYPE_OPTIONS } from "../../types/tracking";
import type { FoodCatalogItem } from "../../types/recommendation";

interface FoodDialogProps {
  open: boolean;
  date: string;
  initial?: FoodIntake | null;
  onClose: () => void;
  onSaved: (message: string) => void;
}

const formatValue = (value: number, unit: string): string =>
  `${Number.isInteger(value) ? value : value.toFixed(1)} ${unit}`;

const FoodDialog = ({ open, date, initial, onClose, onSaved }: FoodDialogProps) => {
  const queryClient = useQueryClient();
  const [foodItemId, setFoodItemId] = useState("");
  const [quantity, setQuantity] = useState("100");
  const [unit, setUnit] = useState("g");
  const [mealType, setMealType] = useState("breakfast");
  const [consumedOn, setConsumedOn] = useState(date);
  const [consumedTime, setConsumedTime] = useState<string | null>(
    dayjs().format("HH:mm"),
  );
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      return;
    }

    setFoodItemId(initial?.foodItemId ?? "");
    setQuantity(initial?.quantity == null ? "100" : String(initial.quantity));
    setUnit(initial?.unit ?? "g");
    setMealType(initial?.mealType ?? "breakfast");
    setConsumedOn(initial?.consumedOn ?? date);
    setConsumedTime(initial?.consumedTime ?? dayjs().format("HH:mm"));
    setNotes(initial?.notes ?? "");
    setError(null);
  }, [open, initial, date]);

  const catalogQuery = useQuery({
    queryKey: recommendationQueryKeys.catalog,
    queryFn: () => getFoodCatalog(),
    enabled: open,
    staleTime: 1000 * 60 * 10,
    retry: false,
  });

  const catalog = catalogQuery.data ?? [];
  const selectedFood =
    catalog.find((catalogItem) => catalogItem.id === foodItemId) ?? null;
  const deferredQuantity = useDeferredValue(quantity);
  const numericQuantity = Number(deferredQuantity);
  const canPreview =
    open &&
    Boolean(selectedFood) &&
    Number.isFinite(numericQuantity) &&
    numericQuantity > 0 &&
    unit.trim() !== "";

  const previewQuery = useQuery({
    queryKey: recommendationQueryKeys.preview(
      selectedFood?.id ?? "",
      numericQuantity,
      unit,
    ),
    queryFn: () =>
      getFoodNutritionPreview(
        selectedFood?.id ?? "",
        numericQuantity,
        unit,
      ),
    enabled: canPreview,
    retry: false,
  });

  const mutation = useMutation({
    mutationFn: async () => {
      if (!selectedFood) {
        throw new Error("Select a food from the nutrition catalog");
      }

      const input = {
        foodItemId: selectedFood.id,
        quantity: Number(quantity),
        unit,
        mealType,
        consumedOn,
        consumedTime,
        notes: notes.trim() || null,
      };

      return initial
        ? updateFoodIntake(initial.id, input)
        : addFoodIntake(input);
    },
    onSuccess: async (result) => {
      if (!result.success) {
        setError(result.message);
        return;
      }

      await queryClient.invalidateQueries({
        queryKey: trackingQueryKeys.daily(consumedOn),
      });
      onSaved(result.message);
      onClose();
    },
    onError: (mutationError: unknown) => {
      setError(getTrackingErrorMessage(mutationError));
    },
  });

  const handleFoodChange = (nextFood: FoodCatalogItem | null): void => {
    setFoodItemId(nextFood?.id ?? "");

    const nextUnit = nextFood?.units[0];

    if (nextUnit) {
      setUnit(nextUnit.unit);
      setQuantity(nextUnit.unit === "g" || nextUnit.unit === "ml" ? "100" : "1");
    }
  };

  const handleSubmit = (): void => {
    if (!selectedFood) {
      setError("Select a food from the nutrition catalog");
      return;
    }

    const parsedQuantity = Number(quantity);

    if (!Number.isFinite(parsedQuantity) || parsedQuantity <= 0) {
      setError("Enter a quantity greater than zero");
      return;
    }

    if (!unit) {
      setError("Select a unit");
      return;
    }

    if (!previewQuery.data || previewQuery.isError) {
      setError("Nutrition could not be calculated for this food and quantity");
      return;
    }

    setError(null);
    mutation.mutate();
  };

  const preview = previewQuery.data;

  return (
    <Dialog fullWidth maxWidth="sm" onClose={onClose} open={open}>
      <DialogTitle sx={{ fontWeight: 800 }}>
        {initial ? "Edit food" : "Add food"}
      </DialogTitle>
      <DialogContent dividers>
        <Stack spacing={2} sx={{ pt: 0.5 }}>
          {error && <Alert severity="error">{error}</Alert>}
          {catalogQuery.isError && (
            <Alert severity="error">
              {getRecommendationErrorMessage(catalogQuery.error)}
            </Alert>
          )}
          <Autocomplete
            autoHighlight
            getOptionLabel={(option) => option.name}
            isOptionEqualToValue={(option, value) => option.id === value.id}
            loading={catalogQuery.isLoading}
            loadingText="Loading food catalog..."
            noOptionsText="No matching food found"
            onChange={(_, value) => handleFoodChange(value)}
            options={catalog}
            renderInput={(params) => (
              <TextField
                {...params}
                autoFocus
                helperText="Search the reference nutrition catalog. Select the exact food and preparation."
                label="Food"
                required
              />
            )}
            renderOption={(props, option) => (
              <Box component="li" {...props} key={option.id}>
                <Box>
                  <Typography variant="body2">{option.name}</Typography>
                  <Typography color="text.secondary" variant="caption">
                    {option.preparation} · {option.category}
                  </Typography>
                </Box>
              </Box>
            )}
            value={selectedFood}
          />
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <NumberField
              label="Quantity"
              min={0}
              onChange={setQuantity}
              required
              step={1}
              value={quantity}
            />
            <TextField
              fullWidth
              label="Unit"
              onChange={(event) => setUnit(event.target.value)}
              required
              select
              value={unit}
            >
              {(selectedFood?.units ?? [{ unit: "g", label: "grams", gramsPerUnit: 1 }]).map(
                (option) => (
                  <MenuItem key={option.unit} value={option.unit}>
                    {option.label}
                  </MenuItem>
                ),
              )}
            </TextField>
          </Stack>
          <TextField
            fullWidth
            label="Meal"
            onChange={(event) => setMealType(event.target.value)}
            select
            value={mealType}
          >
            {MEAL_TYPE_OPTIONS.map((meal) => (
              <MenuItem key={meal.value} value={meal.value}>
                {meal.label}
              </MenuItem>
            ))}
          </TextField>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <DateField
              disableFuture
              label="Date"
              onChange={(value) => setConsumedOn(value ?? date)}
              required
              value={consumedOn}
            />
            <TimeField
              label="Time"
              onChange={setConsumedTime}
              value={consumedTime}
            />
          </Stack>

          <Card elevation={0} variant="outlined">
            <CardContent sx={{ p: 2 }}>
              <Stack
                direction="row"
                spacing={1}
                sx={{ alignItems: "center", justifyContent: "space-between" }}
              >
                <Typography sx={{ fontWeight: 700 }} variant="subtitle2">
                  Calculated nutrition
                </Typography>
                {preview && (
                  <Chip
                    color={preview.isEstimated ? "warning" : "success"}
                    label={preview.isEstimated ? "Estimated" : "Reference values"}
                    size="small"
                  />
                )}
              </Stack>
              {!selectedFood && (
                <Typography color="text.secondary" sx={{ mt: 1 }} variant="body2">
                  Select a food and quantity to calculate nutrition.
                </Typography>
              )}
              {selectedFood && previewQuery.isLoading && (
                <Stack direction="row" spacing={1} sx={{ alignItems: "center", mt: 1 }}>
                  <CircularProgress size={16} />
                  <Typography color="text.secondary" variant="body2">
                    Calculating...
                  </Typography>
                </Stack>
              )}
              {selectedFood && previewQuery.isError && (
                <Alert severity="error" sx={{ mt: 1 }}>
                  {getRecommendationErrorMessage(previewQuery.error)}
                </Alert>
              )}
              {preview && (
                <Stack spacing={1} sx={{ mt: 1 }}>
                  <Typography color="text.secondary" variant="body2">
                    {preview.foodName} · {formatValue(preview.quantity, preview.unitLabel)} ·{" "}
                    {formatValue(preview.totalGrams, "g total")}
                  </Typography>
                  <Stack direction="row" spacing={2} sx={{ flexWrap: "wrap", rowGap: 1 }}>
                    <Typography sx={{ fontWeight: 800 }}>
                      {formatValue(preview.calories, "kcal")}
                    </Typography>
                    <Typography variant="body2">
                      Protein {formatValue(preview.proteinG, "g")}
                    </Typography>
                    <Typography variant="body2">
                      Carbs {formatValue(preview.carbsG, "g")}
                    </Typography>
                    <Typography variant="body2">
                      Fat {formatValue(preview.fatG, "g")}
                    </Typography>
                    <Typography variant="body2">
                      Fibre {formatValue(preview.fiberG, "g")}
                    </Typography>
                  </Stack>
                  <Typography color="text.secondary" variant="caption">
                    Source: {preview.source}. Values are calculated deterministically and stored
                    with this entry.
                  </Typography>
                </Stack>
              )}
            </CardContent>
          </Card>

          <TextField
            fullWidth
            label="Notes"
            multiline
            onChange={(event) => setNotes(event.target.value)}
            rows={2}
            value={notes}
          />
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button disabled={mutation.isPending} onClick={onClose}>
          Cancel
        </Button>
        <Button
          disabled={mutation.isPending || !preview}
          onClick={handleSubmit}
          startIcon={
            mutation.isPending ? <CircularProgress color="inherit" size={16} /> : undefined
          }
          variant="contained"
        >
          {mutation.isPending ? "Saving..." : "Save food"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default FoodDialog;
