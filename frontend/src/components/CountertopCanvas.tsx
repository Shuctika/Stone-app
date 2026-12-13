import { useId } from "react";


import { Box, Stack, Typography, Chip } from "@mui/material";

import type {
  CountertopDesign,
  CornerConfiguration,
  SinkConfiguration,
  Point2D,
  Material,
} from "../types/countertop";

import {
  generateVertices,
  generateEdges,
} from "../utils/geometry";

import {
  generateCornerPath,
  isOutsideCorner,
  getMaxCornerSize,
} from "../utils/corner";

import {
  getResizeHandles,
  type DimensionField,
} from "../utils/resizeHandles";

interface Props {
  design: CountertopDesign;
  material: Material;
  selectedEdge: number | null;
  selectedCorner: number | null;
  selectedSink: number | null;
  onEdgeSelect: (index: number) => void;
  onCornerSelect: (index: number) => void;
  onSinkSelect: (index: number) => void;
  onCornerChange: (configuration: CornerConfiguration) => void;
  onDimensionChange: (field: DimensionField, value: number) => void;
  onSinkChange: (
  index: number,
  sink: SinkConfiguration
) => void;

}

import CanvasSurface from "./canvas/CanvasSurface";
import CanvasEdges from "./canvas/CanvasEdges";
import CanvasDimensions from "./canvas/CanvasDimensions";
import CanvasSinks from "./canvas/CanvasSinks";
import CanvasCorners from "./canvas/CanvasCorners";
import CanvasResizeHandles from "./canvas/CanvasResizeHandles";
import CanvasCornerHandle from "./canvas/CanvasCornerHandle";
import CanvasLegend from "./canvas/CanvasLegend";
import { useCanvasDrag } from "../hooks/useCanvasDrag";
export default function CountertopCanvas({
  design,
  material,
  selectedEdge,
  selectedCorner,
  selectedSink,
  onEdgeSelect,
  onCornerSelect,
  onSinkSelect,
  onCornerChange,
  onDimensionChange,
  onSinkChange,
}: Props) {
  const gridId = useId();
  // 1. Derived geometry

  const vertices = generateVertices(design);
  const edges = generateEdges(vertices);
  const handles = getResizeHandles(design);
  const countertopPath = generateCornerPath(vertices, design);

  const edgeConfigurations = new Map(
    design.edges.map(edge => [edge.edgeIndex, edge])
  );

  const cornerConfigurations = new Map(
    design.corners.map(corner => [corner.cornerIndex, corner])
  );

  const padding = 22;

  const maxX = Math.max(...vertices.map(point => point.x));
  const maxY = Math.max(...vertices.map(point => point.y));


 const baseViewBox = `${-padding} ${-padding} ${maxX + padding * 2} ${maxY + padding * 2}`;
  // 2. Corner geometry

  function getPreviousVertex(index: number): Point2D {
    return vertices[
      (index - 1 + vertices.length) % vertices.length
    ];
  }

  function getCornerTrim(index: number): number {
    const corner = cornerConfigurations.get(index);

    if (
      !corner ||
      corner.treatment === "Square" ||
      !isOutsideCorner(vertices, index)
    ) {
      return 0;
    }

    return Math.max(
      0,
      Math.min(
        corner.size,
        getMaxCornerSize(vertices, index)
      )
    );
  }


 const { svgRef, viewBox, handleDimensionPointerDown, handleCornerPointerDown, handleSinkPointerDown, handlePointerMove, handlePointerEnd } = useCanvasDrag({ design, vertices, cornerConfigurations, baseViewBox, getPreviousVertex, getCornerTrim, onCornerSelect, onSinkSelect, onCornerChange, onDimensionChange, onSinkChange });
  return (
    <Stack sx={{ gap: 2 }}>
      {/* Workspace header */}

      <Stack
        sx={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 1,
        }}
      >
        <Box>
          <Typography variant="h6">
            Countertop workspace
          </Typography>

          <Typography
            variant="caption"
            sx={{ color: "text.secondary" }}
          >
            Top view · Dimensions in inches
          </Typography>
        </Box>

        <Chip
          label={`${edges.length} edges · ${design.sinks.length} sinks`}
          size="small"
          variant="outlined"
        />
      </Stack>

      {/* SVG workspace */}

      <Box
        sx={{
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 2,
          overflow: "hidden",
          bgcolor: "#F8FAFC",
        }}
      >
        <svg
          ref={svgRef}
          viewBox={viewBox}
          width="100%"
          height={450}
          style={{
            display: "block",
            touchAction: "none",
            userSelect: "none",
          }}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
          onLostPointerCapture={handlePointerEnd}
        >
          <CanvasSurface {...{gridId, padding, maxX, maxY, edges, edgeConfigurations, countertopPath, material}} />
          <CanvasEdges {...{edges, vertices, edgeConfigurations, selectedEdge, getCornerTrim, onEdgeSelect}} />
          <CanvasDimensions design={design} />
          <CanvasSinks {...{design, selectedSink, onSinkSelect, handleSinkPointerDown}} />
          <CanvasCorners {...{vertices, cornerConfigurations, selectedCorner, onCornerSelect}} />
          <CanvasResizeHandles {...{handles, handleDimensionPointerDown}} />
          <CanvasCornerHandle {...{vertices, cornerConfigurations, selectedCorner, getPreviousVertex, getCornerTrim, handleCornerPointerDown}} />
        </svg>
      </Box>

      <CanvasLegend />
    </Stack>
  );
}
