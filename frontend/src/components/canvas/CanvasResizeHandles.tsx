import { colors } from "./colors";
import type { PointerEvent } from "react";
import type { ResizeHandle } from "../../utils/resizeHandles";

interface Props {
handles: ResizeHandle[]; handleDimensionPointerDown: (event: PointerEvent<SVGRectElement>, handle: ResizeHandle) => void;
}

export default function CanvasResizeHandles({ handles, handleDimensionPointerDown }: Props) {
  return (<>
          {/* Dimension resize handles */}

          {handles.map(handle => (
            <rect
              key={handle.field}
              x={handle.x - 2}
              y={handle.y - 2}
              width={4}
              height={4}
              rx={0.5}
              fill="#FFFFFF"
              stroke={colors.selected}
              strokeWidth={0.7}
              style={{
                cursor:
                  handle.axis === "x"
                    ? "ew-resize"
                    : "ns-resize",
              }}
              onPointerDown={event =>
                handleDimensionPointerDown(event, handle)
              }
            >
              <title>
                {`Drag to resize ${handle.field}`}
              </title>
            </rect>
          ))}

  </>);
}
