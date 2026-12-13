import { useRef, useState } from "react";
import type { PointerEvent } from "react";
import type { CountertopDesign, CornerConfiguration, SinkConfiguration, Point2D } from "../types/countertop";
import { getMaxCornerSize } from "../utils/corner";
import type { DimensionField, ResizeHandle } from "../utils/resizeHandles";

interface BaseDragState {
  pointerId: number;
  inverseMatrix: DOMMatrix;
}

type DragState = BaseDragState & (
  | {
      type: "dimension";
      field: DimensionField;
      axis: "x" | "y";
      startCoordinate: number;
      startValue: number;
    }
  | {
      type: "corner";
      configuration: CornerConfiguration;
      direction: Point2D;
      startPoint: Point2D;
      startSize: number;
      maxSize: number;
    }
    |{
      type: "sink";
      index: number;
      sink: SinkConfiguration;
      startPoint: Point2D;
    }
);
const roundToHalf = (value: number) =>
  Math.round(value * 2) / 2;
interface Props {
 design: CountertopDesign; vertices: Point2D[]; cornerConfigurations: Map<number, CornerConfiguration>; baseViewBox: string;
 getPreviousVertex: (index: number) => Point2D; getCornerTrim: (index: number) => number;
 onCornerSelect: (index: number) => void; onSinkSelect: (index: number) => void;
 onCornerChange: (configuration: CornerConfiguration) => void; onDimensionChange: (field: DimensionField, value: number) => void; onSinkChange: (index: number, sink: SinkConfiguration) => void;
}
export function useCanvasDrag({ design, vertices, cornerConfigurations, baseViewBox, getPreviousVertex, getCornerTrim, onCornerSelect, onSinkSelect, onCornerChange, onDimensionChange, onSinkChange }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const dragRef = useRef<DragState | null>(null);

  const [frozenViewBox, setFrozenViewBox] =
    useState<string | null>(null);

 const viewBox = frozenViewBox ?? baseViewBox;
  function getPointerPosition(
    event: PointerEvent<SVGElement>,
    inverseMatrix: DOMMatrix
  ): Point2D {
    return new DOMPoint(
      event.clientX,
      event.clientY
    ).matrixTransform(inverseMatrix);
  }

  function startDrag(drag: DragState) {
    const svg = svgRef.current;

    if (!svg) return;

    dragRef.current = drag;

    setFrozenViewBox(viewBox);

    svg.setPointerCapture(drag.pointerId);
  }

  // 4. Dimension dragging

  function handleDimensionPointerDown(
    event: PointerEvent<SVGRectElement>,
    handle: ResizeHandle
  ) {
    const matrix = svgRef.current?.getScreenCTM();
    const startValue = design[handle.field];

    if (
      !matrix ||
      startValue === null ||
      event.button !== 0 ||
      dragRef.current
    ) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();

    const inverseMatrix = matrix.inverse();

    const point = getPointerPosition(
      event,
      inverseMatrix
    );

    startDrag({
      type: "dimension",
      field: handle.field,
      axis: handle.axis,
      startCoordinate: point[handle.axis],
      startValue,
      pointerId: event.pointerId,
      inverseMatrix,
    });
  }

  // 5. Corner dragging

  function handleCornerPointerDown(
    event: PointerEvent<SVGCircleElement>,
    index: number
  ) {
    const matrix = svgRef.current?.getScreenCTM();
    const configuration = cornerConfigurations.get(index);

    if (
      !matrix ||
      !configuration ||
      configuration.treatment === "Square" ||
      event.button !== 0 ||
      dragRef.current
    ) {
      return;
    }

    const vertex = vertices[index];
    const previous = getPreviousVertex(index);

    const dx = previous.x - vertex.x;
    const dy = previous.y - vertex.y;

    const length = Math.hypot(dx, dy);

    if (length === 0) return;

    event.preventDefault();
    event.stopPropagation();

    const inverseMatrix = matrix.inverse();

    onCornerSelect(index);

    startDrag({
      type: "corner",
      configuration,
      direction: {
        x: dx / length,
        y: dy / length,
      },
      startPoint: getPointerPosition(event, inverseMatrix),
      startSize: getCornerTrim(index),
      maxSize: getMaxCornerSize(vertices, index),
      pointerId: event.pointerId,
      inverseMatrix,
    });
  }

  // 6. Shared pointer movement

  function handlePointerMove(
    event: PointerEvent<SVGSVGElement>
  ) {
    const drag = dragRef.current;

    if (!drag || drag.pointerId !== event.pointerId) {
      return;
    }

    const point = getPointerPosition(
      event,
      drag.inverseMatrix
    );

    if (drag.type === "dimension") {
      const delta =
        point[drag.axis] - drag.startCoordinate;

      const value = roundToHalf(
        drag.startValue + delta
      );

      onDimensionChange(drag.field, value);

      return;
    }
    if (drag.type === "sink") {
  const dx = point.x - drag.startPoint.x;
  const dy = point.y - drag.startPoint.y;

  onSinkChange(drag.index, {
    ...drag.sink,
    x: roundToHalf(drag.sink.x + dx),
    y: roundToHalf(drag.sink.y + dy),
  });

  return;
}

    const dx = point.x - drag.startPoint.x;
    const dy = point.y - drag.startPoint.y;

    const delta =
      dx * drag.direction.x +
      dy * drag.direction.y;

    const minSize = Math.min(0.5, drag.maxSize);

    const size = Math.min(
      drag.maxSize,
      Math.max(
        minSize,
        roundToHalf(drag.startSize + delta)
      )
    );

    const current =
      cornerConfigurations.get(
        drag.configuration.cornerIndex
      );

    if (current?.size === size) return;

    onCornerChange({
      ...drag.configuration,
      size,
    });
  }

  // 7. End dragging

  function handlePointerEnd(
    event: PointerEvent<SVGSVGElement>
  ) {
    if (dragRef.current?.pointerId !== event.pointerId) {
      return;
    }

    dragRef.current = null;

    setFrozenViewBox(null);

    if (
      event.currentTarget.hasPointerCapture(event.pointerId)
    ) {
      event.currentTarget.releasePointerCapture(
        event.pointerId
      );
    }
  }

  function handleSinkPointerDown(
  event: PointerEvent<SVGGElement>,
  index: number
) {
  const matrix = svgRef.current?.getScreenCTM();
  const sink = design.sinks[index];

  if (
    !matrix ||
    !sink ||
    event.button !== 0 ||
    dragRef.current
  ) {
    return;
  }

  event.preventDefault();
  event.stopPropagation();

  const inverseMatrix = matrix.inverse();

  onSinkSelect(index);

  startDrag({
    type: "sink",
    index,
    sink,
    startPoint: getPointerPosition(
      event,
      inverseMatrix
    ),
    pointerId: event.pointerId,
    inverseMatrix,
  });
}
  // 8. Render selected corner resize handle

 return { svgRef, viewBox, handleDimensionPointerDown, handleCornerPointerDown, handleSinkPointerDown, handlePointerMove, handlePointerEnd };
}
