import { Alert, Button, Chip, Divider, MenuItem, Paper, Stack, TextField, ToggleButton, ToggleButtonGroup, Typography } from "@mui/material";
import EdgeEditor from "./EdgeEditor";
import CornerEditor from "../../components/counterTopEditors/CornerEditor";
import SinkEditor from "../../components/counterTopEditors/SinkEditor";
import { MATERIALS, type CountertopDesign, type CountertopShape, type Material, type EdgeConfiguration, type CornerConfiguration, type SinkConfiguration } from "../../types/countertop";
import type { DimensionField } from "../../utils/resizeHandles";
import { generateVertices, generateEdges } from "../../utils/geometry";
import { isOutsideCorner, getMaxCornerSize } from "../../utils/corner";

interface Props {
  design: CountertopDesign;
  material: Material;
  customerName: string;
  valid: boolean;
  canCalculate: boolean;
  dimensionDrafts: Partial<Record<DimensionField, string>>;
  selection: { type: "edge" | "corner" | "sink"; index: number } | null;
  featureError: string | null;
  setFeatureError: (value: string | null) => void;
  setCustomerName: (value: string) => void;
  setMaterial: (value: Material) => void;
  handleShapeChange: (shape: CountertopShape | null) => void;
  updateDimension: (field: DimensionField, value: string) => void;
  clearDimensionDraft: (field: DimensionField) => void;
  handleAddSink: () => void;
  handleSinkChange: (index: number, sink: SinkConfiguration) => void;
  handleRemoveSink: (index: number) => void;
  handleEdgeChange: (configuration: EdgeConfiguration) => void;
  handleCornerChange: (configuration: CornerConfiguration) => void;
}

const shapes: {
  value: CountertopShape;
  label: string;
}[] = [
  { value: "Rectangle", label: "Rectangle" },
  { value: "LShape", label: "L" },
  { value: "UShape", label: "U" },
];

export const dimensionFields: {
  name: DimensionField;
  label: string;
  visible: (shape: CountertopShape) => boolean;
}[] = [
  {
    name: "width",
    label: "Width (in)",
    visible: () => true,
  },
  {
    name: "depth",
    label: "Depth (in)",
    visible: () => true,
  },
  {
    name: "leftLeg",
    label: "Left leg (in)",
    visible: shape => shape !== "Rectangle",
  },
  {
    name: "rightLeg",
    label: "Right leg (in)",
    visible: shape => shape === "UShape",
  },
];

function isPositive(value: number | null): value is number {
  return value !== null &&
    Number.isFinite(value) &&
    value > 0;
}

export default function ConfigurationPanel({
  design,
  material,
  customerName,
  valid,
  canCalculate,
  dimensionDrafts,
  selection,
  featureError,
  setFeatureError,
  setCustomerName,
  setMaterial,
  handleShapeChange,
  updateDimension,
  clearDimensionDraft,
  handleAddSink,
  handleSinkChange,
  handleRemoveSink,
  handleEdgeChange,
  handleCornerChange
}: Props) {
  const visibleFields = dimensionFields.filter(
    field => field.visible(design.shape)
  );
  const vertices = valid ? generateVertices(design) : [];
  const edges = valid ? generateEdges(vertices) : [];

  const selectedEdge =
    selection?.type === "edge"
      ? selection.index
      : null;

  const selectedCorner =
    selection?.type === "corner"
      ? selection.index
      : null;

  const selectedEdgeData =
    selectedEdge !== null
      ? edges[selectedEdge]
      : undefined;

  const selectedSink =
  selection?.type === "sink"
    ? selection.index
    : null;

const selectedSinkData =
  selectedSink !== null
    ? design.sinks[selectedSink]
    : undefined;

  const edgeConfiguration: EdgeConfiguration | null =
    selectedEdgeData
      ? design.edges.find(
          edge => edge.edgeIndex === selectedEdgeData.index
        ) ?? {
          edgeIndex: selectedEdgeData.index,
          profile: "Straight",
          isWallFacing: false,
        }
      : null;

  const cornerConfiguration: CornerConfiguration | null =
    selectedCorner !== null &&
    vertices[selectedCorner] &&
    isOutsideCorner(vertices, selectedCorner)
      ? design.corners.find(
          corner => corner.cornerIndex === selectedCorner
        ) ?? {
          cornerIndex: selectedCorner,
          treatment: "Square",
          size: 0,
        }
      : null;

  const maxCornerSize = cornerConfiguration
    ? getMaxCornerSize(
        vertices,
        cornerConfiguration.cornerIndex
      )
    : 0;

  const wallCount = design.edges.filter(
    edge => edge.isWallFacing
  ).length;

  const premiumCount = design.edges.filter(
    edge =>
      !edge.isWallFacing &&
      edge.profile !== "Straight"
  ).length;

  const customizedCorners = design.corners.filter(
    corner => corner.treatment !== "Square"
  ).length;
  return (
        <Paper variant="outlined" sx={{ p: 2 }}>
          <Stack sx={{ gap: 2 }}>
            <Typography variant="h6">
              Configuration
            </Typography>

            <Divider />

<Button
  variant="outlined"
  // startIcon={<AddIcon />}
  onClick={handleAddSink}
  disabled={!canCalculate}
>
  Add sink
</Button>

{featureError && (
  <Alert
    severity="warning"
    onClose={() => setFeatureError(null)}
  >
    {featureError}
  </Alert>
)}
            <TextField
              label="Customer name"
              value={customerName}
              required
              fullWidth
              size="small"
              onChange={event =>
                setCustomerName(event.target.value)
              }
            />

            {/* Shape */}

            <Typography sx={{ fontWeight: 600 }}>
              Countertop shape
            </Typography>

            <ToggleButtonGroup
              exclusive
              fullWidth
              size="small"
              color="primary"
              value={design.shape}
              onChange={(_, shape: CountertopShape | null) =>
                handleShapeChange(shape)
              }
            >
              {shapes.map(shape => (
                <ToggleButton
                  key={shape.value}
                  value={shape.value}
                  sx={{
                    flex: 1,
                    textTransform: "none",
                  }}
                >
                  {shape.label}
                </ToggleButton>
              ))}
            </ToggleButtonGroup>

            <Typography
              variant="caption"
              sx={{ color: "text.secondary" }}
            >
              Changing the shape resets edges, corners and sinks.
            </Typography>

            <Divider />

            {/* Dimensions */}

            <Typography sx={{ fontWeight: 600 }}>
              Dimensions
            </Typography>

            {visibleFields.map(field => (
              <TextField
                key={field.name}
                label={field.label}
                type="number"
                size="small"
                fullWidth
                value={
                  dimensionDrafts[field.name] ??
                  design[field.name] ??
                  ""
                }
                error={
                  dimensionDrafts[field.name] === "" ||
                  !isPositive(design[field.name])
                }
                onChange={event =>
                  updateDimension(
                    field.name,
                    event.target.value
                  )
                }
                onBlur={() =>
                  clearDimensionDraft(field.name)
                }
                slotProps={{
                  htmlInput: {
                    min: 0.5,
                    step: 0.5,
                  },
                }}
              />
            ))}

            {!valid && (
              <Alert severity="warning">
                Enter valid dimensions. Legs must be longer
                than the countertop depth.
              </Alert>
            )}

            <Divider />

            {/* Material */}

            <Typography sx={{ fontWeight: 600 }}>
              Material
            </Typography>

            <TextField
              select
              label="Countertop material"
              size="small"
              fullWidth
              value={material}
              onChange={event =>
                setMaterial(event.target.value as Material)
              }
            >
              {MATERIALS.map(item => (
                <MenuItem key={item} value={item}>
                  {item}
                </MenuItem>
              ))}
            </TextField>

            <Divider />

            {/* Selected feature editor */}

            {selectedSinkData && selectedSink !== null ? (
  <SinkEditor
    sink={selectedSinkData}
    index={selectedSink}
    onChange={sink =>
      handleSinkChange(selectedSink, sink)
    }
    onRemove={() =>
      handleRemoveSink(selectedSink)
    }
  />
) :
            cornerConfiguration ? (
              <CornerEditor
                configuration={cornerConfiguration}
                maxSize={maxCornerSize}
                onChange={handleCornerChange}
              />
            ) : selectedEdgeData && edgeConfiguration ? (
              <EdgeEditor
                edgeIndex={selectedEdgeData.index}
                lengthInches={selectedEdgeData.lengthInches}
                configuration={edgeConfiguration}
                onChange={handleEdgeChange}
              />
            ) : (
              <Stack sx={{ gap: 0.5 }}>
                <Typography sx={{ fontWeight: 600 }}>
                  Customize your countertop
                </Typography>

                <Typography
                  variant="body2"
                  sx={{ color: "text.secondary" }}
                >
                  Select an edge, corner or sink on the drawing
                  to customize its finish.
                </Typography>
              </Stack>
            )}

            <Divider />

            {/* Configuration summary */}

            <Stack
              sx={{
                flexDirection: "row",
                flexWrap: "wrap",
                gap: 1,
              }}
            >
              <Chip
                label={`${wallCount} walls`}
                size="small"
                variant="outlined"
              />

              <Chip
                label={`${premiumCount} premium edges`}
                size="small"
                variant="outlined"
              />

              <Chip
                label={`${customizedCorners} custom corners`}
                size="small"
                variant="outlined"
              />
            </Stack>
          </Stack>
        </Paper>
  );
}
