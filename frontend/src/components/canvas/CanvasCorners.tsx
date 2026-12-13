import { colors } from "./colors";
import type { Point2D, CornerConfiguration } from "../../types/countertop";
import { isOutsideCorner } from "../../utils/corner";

interface Props {
vertices: Point2D[]; cornerConfigurations: Map<number, CornerConfiguration>; selectedCorner: number | null; onCornerSelect: (index: number) => void;
}

export default function CanvasCorners({ vertices, cornerConfigurations, selectedCorner, onCornerSelect }: Props) {
  return (<>
          {/* Selectable outside corners */}

          {vertices.map((point, index) => {
            if (!isOutsideCorner(vertices, index)) {
              return null;
            }

            const configuration =
              cornerConfigurations.get(index);

            const selected =
              selectedCorner === index;

            const customized =
              !!configuration &&
              configuration.treatment !== "Square";

            return (
              <circle
                key={`corner-${index}`}
                cx={point.x}
                cy={point.y}
                r={selected ? 2.5 : 1.8}
                fill={
                  selected
                    ? colors.selected
                    : customized
                      ? colors.premium
                      : "#FFFFFF"
                }
                stroke={colors.selected}
                strokeWidth={0.6}
                role="button"
                tabIndex={0}
                aria-pressed={selected}
                aria-label={`Configure corner ${index + 1}`}
                style={{ cursor: "pointer" }}
                onClick={() => onCornerSelect(index)}
                onKeyDown={event => {
                  if (
                    event.key === "Enter" ||
                    event.key === " "
                  ) {
                    event.preventDefault();
                    onCornerSelect(index);
                  }
                }}
              >
                <title>
                  {`Corner ${index + 1} · ${
                    configuration?.treatment ?? "Square"
                  }`}
                </title>
              </circle>
            );
          })}
  </>);
}
