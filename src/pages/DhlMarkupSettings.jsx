import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { Box, Typography, TextField, Button, CircularProgress } from "@mui/material";
import { getDhlMarkup, updateDhlMarkup } from "../api/api";
import { getApiErrorMessage } from "../utils/apiError";

export default function DhlMarkupSettings() {
  const queryClient = useQueryClient();
  const [value, setValue] = useState("");

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["dhl-markup"],
    queryFn: async () => (await getDhlMarkup()).data,
    retry: false,
  });

  // ASSUMPTION: the GET response field is "markup_percentage" (same name the POST uses).
  // Confirm in Postman; if it differs, change only this line.
  const currentMarkup = data?.markup_percentage;

  useEffect(() => {
    if (currentMarkup !== undefined && currentMarkup !== null) {
      setValue(String(currentMarkup));
    }
  }, [currentMarkup]);

  const mutation = useMutation({
    mutationFn: (markup) => updateDhlMarkup(markup),
    onSuccess: () => {
      toast.success("DHL markup updated");
      queryClient.invalidateQueries({ queryKey: ["dhl-markup"] });
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "Failed to update DHL markup")),
  });

  const handleSave = () => {
    const trimmed = String(value).trim();
    const number = Number(trimmed);

    // The backend validates too. This only avoids an obviously bad request.
    if (trimmed === "" || !Number.isFinite(number) || number < 0 || number > 100) {
      toast.error("Markup must be a number between 0 and 100");
      return;
    }

    mutation.mutate(trimmed); // sent as a string, e.g. "10"
  };

  return (
    <Box sx={{ maxWidth: 1200, mx: "auto", p: { xs: 2, md: 4 } }}>
      <Typography variant="h5" sx={{ fontFamily: "serif", fontWeight: 600, mb: 3 }}>
        DHL Markup Settings
      </Typography>

      <Box
        sx={{
          bgcolor: "#fff",
          p: { xs: 3, md: 4 },
          borderRadius: 3,
          boxShadow: "0 4px 20px rgba(0,0,0,0.05)",
          maxWidth: 520,
        }}
      >
        <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
          Percentage added to live DHL rates before they are shown to customers. Customers never
          see the original DHL price or this percentage.
        </Typography>

        {isLoading && (
          <Box sx={{ display: "flex", justifyContent: "center", py: 2 }}>
            <CircularProgress size={24} />
          </Box>
        )}

        {isError && (
          <Typography variant="body2" color="error" sx={{ mb: 2 }}>
            {getApiErrorMessage(error, "Could not load the DHL markup.")}
          </Typography>
        )}

        {!isLoading && !isError && (
          <>
            <Typography variant="body2" sx={{ mb: 1 }}>
              Current markup: <strong>{currentMarkup ?? "-"}%</strong>
            </Typography>

            <TextField
              label="Markup percentage"
              type="number"
              fullWidth
              value={value}
              onChange={(e) => setValue(e.target.value)}
              inputProps={{ min: 0, max: 100, step: "0.01" }}
              sx={{ mb: 2, "& .MuiOutlinedInput-root": { borderRadius: 2 } }}
            />

            <Button
              onClick={handleSave}
              variant="contained"
              disabled={mutation.isPending}
              sx={{
                bgcolor: "#3D1613",
                color: "#F5F5F3",
                textTransform: "none",
                borderRadius: 2,
                px: 4,
                "&:hover": { bgcolor: "#2a0f0d" },
              }}
            >
              {mutation.isPending ? "Saving..." : "Save"}
            </Button>
          </>
        )}
      </Box>
    </Box>
  );
}