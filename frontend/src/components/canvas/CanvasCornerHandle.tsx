import { colors } from "./colors";
import type { Point2D, CornerConfiguration } from "../../types/countertop";
import { isOutsideCorner, moveTowards } from "../../utils/corner";
import type { PointerEvent } from "react";
interface Props { vertices: Point2D[]; cornerConfigurations: Map<number, CornerConfiguration>; selectedCorner: number | null; getPreviousVertex: (index: number) => Point2D; getCornerTrim: (index: number) => number; handleCornerPointerDown: (event: PointerEvent<SVGCircleElement>, index: number) => void; }
export default function CanvasCornerHandle({ vertices, cornerConfigurations, selectedCorner, getPreviousVertex, getCornerTrim, handleCornerPointerDown }: Props) {
    if (selectedCorner === null) return null;

    const configuration =
      cornerConfigurations.get(selectedCorner);

    if (
      !configuration ||
      configuration.treatment === "Square" ||
      !vertices[selectedCorner] ||
      !isOutsideCorner(vertices, selectedCorner)
    ) {
      return null;
    }

    const current = vertices[selectedCorner];
    const previous = getPreviousVertex(selectedCorner);
    const size = getCornerTrim(selectedCorner);

    const handle = moveTowards(
      current,
      previous,
      size
    );

    return (
      <g>
        <line
          x1={current.x}
          y1={current.y}
          x2={handle.x}
          y2={handle.y}
          stroke={colors.selected}
          strokeWidth={0.5}
          strokeDasharray="1 1"
          pointerEvents="none"
        />

        <circle
          cx={handle.x}
          cy={handle.y}
          r={2}
          fill="#FFFFFF"
          stroke={colors.selected}
          strokeWidth={0.8}
          style={{ cursor: "grab" }}
          onPointerDown={event =>
            handleCornerPointerDown(
              event,
              selectedCorner
            )
          }
        >
          <title>
            {`Drag to resize corner · ${size.toFixed(1)} in`}
          </title>
        </circle>
      </g>
    );
  }
