import {
  Box,
  Stack,
  Typography,
  TextField,
  MenuItem,
  Chip,
} from "@mui/material";

import type {
  CornerConfiguration,
  CornerTreatment,
} from "../../types/countertop";

interface Props {
  configuration: CornerConfiguration;
  maxSize: number;
  onChange: (
    configuration: CornerConfiguration
  ) => void;
}

const treatments: {
  value: CornerTreatment;
  label: string;
  price: number;
  path: string;
}[] = [
  {
    value: "Square",
    label: "Square",
    price: 0,
    path: "M5 5 H55 V55 H5 Z",
  },
  {
    value: "Rounded",
    label: "Rounded",
    price: 30,
    path: "M5 5 H35 A20 20 0 0 1 55 25 V55 H5 Z",
  },
  {
    value: "Clipped",
    label: "Clipped",
    price: 25,
    path: "M5 5 H35 L55 25 V55 H5 Z",
  },
];

export default function CornerEditor({
  configuration,
  maxSize,
  onChange,
}: Props) {
  const selectedTreatment = treatments.find(
    (item) =>
      item.value === configuration.treatment
  );

  return (
    <Stack sx={{ gap: 2 }}>
      <Stack
        sx={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Typography sx={{ fontWeight: 600 }}>
          Corner treatment
        </Typography>

        <Chip
          label={`Corner ${
            configuration.cornerIndex + 1
          }`}
          size="small"
          color="primary"
          variant="outlined"
        />
      </Stack>

      {/* Visual treatment selection */}

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns:
            "repeat(3, minmax(0, 1fr))",
          gap: 1,
        }}
      >
        {treatments.map((item) => {
          const selected =
            item.value === configuration.treatment;

          return (
            <Box
              component="button"
              type="button"
              key={item.value}
              aria-pressed={selected}
              onClick={() =>
                onChange({
                  ...configuration,
                  treatment: item.value,
                  size:
                    item.value === "Square"
                      ? 0
                      : Math.min(
                          configuration.size || 2,
                          maxSize
                        ),
                })
              }
              sx={{
                cursor: "pointer",
                border: "1px solid",
                borderColor: selected
                  ? "primary.main"
                  : "divider",

                bgcolor: selected
                  ? "#F0FDFA"
                  : "background.paper",

                borderRadius: 2,
                p: 0.8,
                minWidth: 0,

                "&:hover": {
                  borderColor: "primary.main",
                },
              }}
            >
              <svg
                viewBox="0 0 60 60"
                width="100%"
                height="45"
              >
                <path
                  d={item.path}
                  fill="#CBD5E1"
                  stroke={
                    selected
                      ? "#0F766E"
                      : "#64748B"
                  }
                  strokeWidth={2}
                />
              </svg>

              <Typography
                variant="caption"
                sx={{
                  display: "block",
                  fontWeight: 600,
                  color: "text.primary",
                }}
              >
                {item.label}
              </Typography>

              <Typography
                variant="caption"
                sx={{
                  display: "block",
                  color: "text.secondary",
                }}
              >
                {item.price === 0
                  ? "Included"
                  : `+$${item.price}`}
              </Typography>
            </Box>
          );
        })}
      </Box>

      {configuration.treatment !== "Square" && (
        <TextField
          select
          fullWidth
          size="small"
          label={
            configuration.treatment === "Rounded"
              ? "Corner radius"
              : "Clip size"
          }
          value={configuration.size}
          onChange={(event) =>
            onChange({
              ...configuration,
              size: Number(event.target.value),
            })
          }
        >
          {Array.from(
            new Set([
              configuration.size,
              ...[0.5, 1, 2, 3, 4, 5, 6]
                .filter((size) => size <= maxSize),
            ])
          )
            .filter(
              (size) => size > 0 && size <= maxSize
            )
            .sort((a, b) => a - b)
            .map((size) => (
              <MenuItem key={size} value={size}>
                {size} inches
              </MenuItem>
            ))}
        </TextField>
      )}

      <Typography
        variant="caption"
        sx={{ color: "text.secondary" }}
      >
        {selectedTreatment?.price
          ? `Additional fabrication: $${selectedTreatment.price}`
          : "Standard corner included."}
      </Typography>
    </Stack>
  );
}