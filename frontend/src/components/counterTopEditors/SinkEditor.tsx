import {
  Alert,
  Box,
  Button,
  Chip,
  Divider,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";

// import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";

import type {
  SinkConfiguration,
  SinkType,
} from "../../types/countertop";

interface Props {
  sink: SinkConfiguration;
  index: number;
  onChange: (sink: SinkConfiguration) => void;
  onRemove: () => void;
}

const sinkTypes = [
  {
    value: "DropIn",
    label: "Drop-in",
    price: 125,
  },
  {
    value: "Undermount",
    label: "Undermount",
    price: 200,
  },
] as const;

const fields = [
  { name: "width", label: "Width (in)", min: 0.5 },
  { name: "depth", label: "Depth (in)", min: 0.5 },
  { name: "x", label: "X position (in)", min: 0 },
  { name: "y", label: "Y position (in)", min: 0 },
] as const;

export default function SinkEditor({
  sink,
  index,
  onChange,
  onRemove,
}: Props) {
  function updateField(
    field: "width" | "depth" | "x" | "y",
    rawValue: string
  ) {
    if (rawValue === "") return;

    const value = Number(rawValue);

    if (!Number.isFinite(value)) return;

    onChange({
      ...sink,
      [field]: value,
    });
  }

  return (
    <Stack sx={{ gap: 2 }}>
      <Stack
        sx={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
          Sink cutout
        </Typography>

        <Chip
          label={`Sink ${index + 1}`}
          size="small"
          color="primary"
          variant="outlined"
        />
      </Stack>

      <TextField
        select
        label="Sink type"
        value={sink.type}
        onChange={event =>
          onChange({
            ...sink,
            type: event.target.value as SinkType,
          })
        }
      >
        {sinkTypes.map(type => (
          <MenuItem key={type.value} value={type.value}>
            {type.label} · +${type.price}
          </MenuItem>
        ))}
      </TextField>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 1.5,
        }}
      >
        {fields.map(field => (
          <TextField
            key={field.name}
            label={field.label}
            type="number"
            value={sink[field.name]}
            onChange={event =>
              updateField(field.name, event.target.value)
            }
            slotProps={{
              htmlInput: {
                min: field.min,
                step: 0.5,
              },
            }}
          />
        ))}
      </Box>

      <Alert severity="info" icon={false}>
        Drag the sink on the canvas to reposition it.
      </Alert>

      <Divider />

      <Button
        color="error"
        variant="outlined"
        // startIcon={<DeleteOutlineIcon />}
        onClick={onRemove}
      >
        Remove sink
      </Button>
    </Stack>
  );
}