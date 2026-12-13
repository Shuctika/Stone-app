import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Alert, Box, Button, Chip, Stack, Typography } from "@mui/material";
import { updateJob, type Job } from "../../api";
import ConfigurationPanel, { dimensionFields } from "../../components/counterTopEditors/ConfigurationPanel";
import DrawingPanel from "../../components/counterTopEditors/DrawingPanel";
import PricingPanel from "../../components/counterTopEditors/PricingPanel";
import { createDefaultDesign, MATERIALS, type CountertopDesign, type CountertopShape, type EdgeConfiguration, type CornerConfiguration, type Material, type SinkConfiguration } from "../../types/countertop";
import type { DimensionField } from "../../utils/resizeHandles";
import { useQuote } from "../../hooks/useQuote";
import { createSink, isValidSink } from "../../utils/sink";

interface Props {
  job: Job;
}

type Selection = {
  type: "edge" | "corner"|"sink";
  index: number;
} | null;


function isPositive(value: number | null): value is number {
  return value !== null &&
    Number.isFinite(value) &&
    value > 0;
}

function isValidDesign(design: CountertopDesign): boolean {
  const { shape, width, depth, leftLeg, rightLeg } = design;

  if (!isPositive(width) || !isPositive(depth)) {
    return false;
  }

  if (shape === "Rectangle") return true;

  if (
    width <= depth ||
    !isPositive(leftLeg) ||
    leftLeg <= depth
  ) {
    return false;
  }

  if (shape === "LShape") return true;

  return (
    width > depth * 2 &&
    isPositive(rightLeg) &&
    rightLeg > depth
  );
}

function getMaterial(material: string): Material {
  const normalizedMaterial = material.trim().toLowerCase();
  return MATERIALS.find(option => option.toLowerCase() === normalizedMaterial)
    ?? "Quartz";
}

function createSnapshot(
  customerName: string,
  material: string,
  design: CountertopDesign
) {
  return JSON.stringify({
    customerName,
    material,
    design,
  });
}

const panelStyles = {
  minHeight: 0,
  minWidth: 0,

  overflowY: {
    xs: "visible",
    lg: "auto",
  },

  overflowX: {
    xs: "visible",
    lg: "hidden",
  },

  overscrollBehavior: "contain",
} as const;

export default function CountertopEditor({ job }: Props) {
  const queryClient = useQueryClient();

  const [featureError, setFeatureError] =
  useState<string | null>(null);


function handleAddSink() {
  const sink = createSink(design);

  if (!sink) {
    setFeatureError(
      "Could not find space for a standard sink. Try increasing the countertop dimensions."
    );

    return;
  }

  setFeatureError(null);

  setSelection({
    type: "sink",
    index: design.sinks.length,
  });

  setDesign(previous => ({
    ...previous,
    sinks: [...previous.sinks, sink],
  }));
}

function handleSinkChange(
  index: number,
  sink: SinkConfiguration
) {
  if (!isValidSink(design, sink, index)) {
    setFeatureError(
      "The sink must fit inside the countertop without overlapping another sink."
    );

    return;
  }

  setFeatureError(null);

  setDesign(previous => ({
    ...previous,
    sinks: previous.sinks.map((existing, i) =>
      i === index ? sink : existing
    ),
  }));
}

function handleRemoveSink(index: number) {
  setDesign(previous => ({
    ...previous,
    sinks: previous.sinks.filter(
      (_, i) => i !== index
    ),
  }));

  setSelection(null);
  setFeatureError(null);
}

  const [design, setDesign] = useState<CountertopDesign>(
    () => job.design ?? createDefaultDesign()
  );

  const [material, setMaterial] = useState<Material>(
    () => getMaterial(job.material)
  );

  const [customerName, setCustomerName] =
    useState(job.customerName);

  const [selection, setSelection] =
    useState<Selection>(null);

  const [dimensionDrafts, setDimensionDrafts] = useState<
    Partial<Record<DimensionField, string>>
  >({});

  const [savedSnapshot, setSavedSnapshot] = useState(
    () => createSnapshot(
      job.customerName,
      job.material,
      job.design ?? createDefaultDesign()
    )
  );

  const valid = isValidDesign(design);

  const visibleFields = dimensionFields.filter(
    field => field.visible(design.shape)
  );

  const hasEmptyDimension = visibleFields.some(
    field => dimensionDrafts[field.name] === ""
  );

  const canCalculate = valid && !hasEmptyDimension;

  const selectedEdge =
    selection?.type === "edge"
      ? selection.index
      : null;

  const selectedCorner =
    selection?.type === "corner"
      ? selection.index
      : null;
  const selectedSink =
  selection?.type === "sink"
    ? selection.index
    : null;
  const hasUnsavedChanges =
    createSnapshot(customerName, material, design) !==
    savedSnapshot;


  const {
    data: quote,
    isFetching,
    isDebouncing,
    isError,
    error,
  } = useQuote(design, material, canCalculate);

  const isCalculating =
    canCalculate && (isFetching || isDebouncing);

  const hasCurrentQuote =
    canCalculate &&
    !isCalculating &&
    !isError &&
    !!quote;

  // Save job

  const saveMutation = useMutation({
    mutationFn: updateJob,

    onSuccess: updatedJob => {
      queryClient.setQueryData(
        ["jobs", updatedJob.id],
        updatedJob
      );

      queryClient.invalidateQueries({
        queryKey: ["jobs"],
        exact: true,
      });

      setSavedSnapshot(
        createSnapshot(
          updatedJob.customerName,
          updatedJob.material,
          updatedJob.design
        )
      );
    },
  });

  const canSave =
    hasUnsavedChanges &&
    hasCurrentQuote &&
    !!customerName.trim() &&
    !saveMutation.isPending;

  function handleSave() {
    if (!canSave) return;

    saveMutation.mutate({
      ...job,
      customerName: customerName.trim(),
      material,
      design,
    });
  }

  function handleShapeChange(shape: CountertopShape | null) {
    if (!shape || shape === design.shape) return;

    setSelection(null);
    setDimensionDrafts({});

    setDesign(previous => {
      const depth = Math.max(0.5, previous.depth);
      const gap = 0.5;

      const minWidth =
        shape === "UShape"
          ? depth * 2 + gap
          : shape === "LShape"
            ? depth + gap
            : gap;

      return {
        ...previous,
        shape,
        depth,
        width: Math.max(previous.width, minWidth),

        leftLeg:
          shape === "Rectangle"
            ? null
            : Math.max(previous.leftLeg ?? 84, depth + gap),

        rightLeg:
          shape === "UShape"
            ? Math.max(previous.rightLeg ?? 72, depth + gap)
            : null,

        edges: [],
        corners: [],
        sinks: [],
      };
    });
  }

  // Dimension inputs

  function updateDimension(
    field: DimensionField,
    rawValue: string
  ) {
    setDimensionDrafts(previous => ({
      ...previous,
      [field]: rawValue,
    }));

    if (rawValue.trim() === "") return;

    const value = Number(rawValue);

    if (!Number.isFinite(value)) return;

    setDesign(previous => ({
      ...previous,
      [field]: value,
    }));
  }

  function clearDimensionDraft(field: DimensionField) {
    setDimensionDrafts(previous => {
      if (!(field in previous)) return previous;

      const next = { ...previous };

      delete next[field];

      return next;
    });
  }

  // Drag resizing

  function handleResize(
    field: DimensionField,
    value: number
  ) {
    if (!Number.isFinite(value)) return;

    clearDimensionDraft(field);

    setDesign(previous => {
      const gap = 0.5;

      let nextValue = Math.max(gap, value);

      if (field === "width") {
        if (previous.shape === "LShape") {
          nextValue = Math.max(
            nextValue,
            previous.depth + gap
          );
        }

        if (previous.shape === "UShape") {
          nextValue = Math.max(
            nextValue,
            previous.depth * 2 + gap
          );
        }
      }

      if (
        field === "depth" &&
        previous.shape !== "Rectangle"
      ) {
        const maxDepth = Math.min(
          previous.shape === "UShape"
            ? (previous.width - gap) / 2
            : previous.width - gap,

          (previous.leftLeg ?? 0) - gap,

          previous.shape === "UShape"
            ? (previous.rightLeg ?? 0) - gap
            : Infinity
        );

        if (maxDepth < gap) return previous;

        nextValue = Math.min(nextValue, maxDepth);
      }

      if (field === "leftLeg" || field === "rightLeg") {
        nextValue = Math.max(
          nextValue,
          previous.depth + gap
        );
      }

      if (previous[field] === nextValue) {
        return previous;
      }

      return {
        ...previous,
        [field]: nextValue,
      };
    });
  }

  // Edge customization

  function handleEdgeChange(configuration: EdgeConfiguration) {
    setDesign(previous => ({
      ...previous,

      edges: [
        ...previous.edges.filter(
          edge => edge.edgeIndex !== configuration.edgeIndex
        ),
        configuration,
      ].sort((a, b) => a.edgeIndex - b.edgeIndex),
    }));
  }

  // Corner customization

  function handleCornerChange(configuration: CornerConfiguration) {
    setDesign(previous => ({
      ...previous,
      corners: [
        ...previous.corners.filter(
          corner =>
            corner.cornerIndex !== configuration.cornerIndex
        ),
        configuration,
      ].sort((a, b) => a.cornerIndex - b.cornerIndex),
    }));
  }

  return (
    <Box
      sx={{
        maxWidth: 1600,
        mx: "auto",
        height: "calc(100vh - 80px)",
        display: "flex",
        flexDirection: "column",
        minHeight: 0,
        overflow: { xs: "visible", lg: "hidden" },
        boxSizing: "border-box",
        
      }}
    >
      {/* Page header */}

      <Stack
        sx={{
          flexDirection: { xs: "column", sm: "row" },
          justifyContent: "space-between",
          alignItems: { xs: "flex-start", sm: "center" },
          position: "sticky",
          top:0,
          flexShrink:0,
          zIndex: 10,
          backgroundColor: "background.paper",
          gap: 2,
          p:1,
          boxShadow: "0 4px 6px -4px rgba(0, 0, 0, 0.2)",
          borderRadius:1,
          mb: 2,
        }}
      >
        <Box>
          <Typography variant="h4">
            {customerName }
          </Typography>

          <Typography
            variant="body2"
            sx={{ color: "text.secondary", mt: 0.5 }}
          >
            Job #{job.id} · Countertop designer
          </Typography>
        </Box>

        <Stack
          sx={{
            flexDirection: "row",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 1.5,
          }}
        >
          <Chip
            size="small"
            color={
              saveMutation.isPending
                ? "default"
                : hasUnsavedChanges
                  ? "warning"
                  : "success"
            }
            label={
              saveMutation.isPending
                ? "Saving..."
                : hasUnsavedChanges
                  ? "Unsaved changes"
                  : "Saved"
            }
          />

          <Button
            variant="contained"
            // startIcon={<SaveOutlinedIcon />}
            onClick={handleSave}
            disabled={!canSave}
            sx={{ px: 3, py: 1 }}
          >
            {saveMutation.isPending
              ? "Saving..."
              : "Save design"}
          </Button>
        </Stack>
      </Stack>

      {saveMutation.isError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {saveMutation.error.message}
        </Alert>
      )}

      {saveMutation.isSuccess && !hasUnsavedChanges && (
        <Alert severity="success" sx={{ mb: 2 }}>
          Countertop design saved successfully.
        </Alert>
      )}

      {/* Three-column workspace */}

      <Box
  sx={{
    display: "grid",

    gridTemplateColumns: {
      xs: "minmax(0, 1fr)",
      md: "260px minmax(0, 1fr)",
      lg: "280px minmax(0, 1fr) 300px",
    },

    gridTemplateRows: {
      lg: "minmax(0, 1fr)",
    },

    gap: 2,
    flex: 1,
    minHeight: 0,

    alignItems: {
      xs: "start",
      lg: "stretch",
    },

    overflow: {
      xs: "visible",
      lg: "hidden",
    },
  }}
>
        <Box sx={panelStyles}>
        <ConfigurationPanel
          design={design}
          material={material}
          customerName={customerName}
          valid={valid}
          canCalculate={canCalculate}
          dimensionDrafts={dimensionDrafts}
          selection={selection}
          featureError={featureError}
          setFeatureError={setFeatureError}
          setCustomerName={setCustomerName}
          setMaterial={setMaterial}
          handleShapeChange={handleShapeChange}
          updateDimension={updateDimension}
          clearDimensionDraft={clearDimensionDraft}
          handleAddSink={handleAddSink}
          handleSinkChange={handleSinkChange}
          handleRemoveSink={handleRemoveSink}
          handleEdgeChange={handleEdgeChange}
          handleCornerChange={handleCornerChange}
        />
        </Box>
        <Box sx={panelStyles}>
        <DrawingPanel
          valid={valid}
          design={design}
          material={material}
          selectedEdge={selectedEdge}
          selectedCorner={selectedCorner}
          selectedSink={selectedSink}
          onEdgeSelect={index =>
            setSelection({ type: "edge", index })
          }
          onCornerSelect={index =>
            setSelection({ type: "corner", index })
          }
          onSinkSelect={index =>
            setSelection({ type: "sink", index })
          }
          onDimensionChange={handleResize}
          onCornerChange={handleCornerChange}
          onSinkChange={handleSinkChange}
        />
        </Box>
        <Box sx={panelStyles}>
        <PricingPanel
          quote={quote}
          canCalculate={canCalculate}
          isCalculating={isCalculating}
          hasCurrentQuote={hasCurrentQuote}
          isError={isError}
          error={error}
        />
        </Box>
      </Box>
    </Box>
  );
}
