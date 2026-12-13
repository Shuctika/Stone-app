import { colors } from "./colors";
import type { generateEdges } from "../../utils/geometry";
import type { EdgeConfiguration } from "../../types/countertop";
type Edges = ReturnType<typeof generateEdges>;
import { moveTowards } from "../../utils/corner";
import type { Point2D } from "../../types/countertop";

interface Props {
edges: Edges; vertices: Point2D[] | readonly Point2D[]; edgeConfigurations: Map<number, EdgeConfiguration>; selectedEdge: number | null; getCornerTrim: (index: number) => number; onEdgeSelect: (index: number) => void;
}

export default function CanvasEdges({ edges, vertices, edgeConfigurations, selectedEdge, getCornerTrim, onEdgeSelect }: Props) {
  return (<>
          {/* Selectable edges */}

          {edges.map(edge => {
            const configuration =
              edgeConfigurations.get(edge.index);

            const selected =
              selectedEdge === edge.index;

            const wall =
              configuration?.isWallFacing ?? false;

            const premium =
              !!configuration &&
              !wall &&
              configuration.profile !== "Straight";

            const color = selected
              ? colors.selected
              : wall
                ? colors.wall
                : premium
                  ? colors.premium
                  : colors.standard;

            const nextIndex =
              (edge.index + 1) % vertices.length;

            const startTrim = getCornerTrim(edge.index);
            const endTrim = getCornerTrim(nextIndex);

            const start = moveTowards(
              edge.start,
              edge.end,
              startTrim
            );

            const end = moveTowards(
              edge.end,
              edge.start,
              endTrim
            );

            const line = {
              x1: start.x,
              y1: start.y,
              x2: end.x,
              y2: end.y,
            };

            return (
              <g key={`edge-${edge.index}`}>
                <line
                  {...line}
                  stroke={color}
                  strokeWidth={
                    selected ? 2 : premium ? 1.5 : 0.8
                  }
                  strokeDasharray={
                    wall ? "3 2" : undefined
                  }
                  pointerEvents="none"
                />

                {/* Invisible larger click target */}

                <line
                  {...line}
                  stroke="transparent"
                  strokeWidth={5}
                  role="button"
                  tabIndex={0}
                  aria-pressed={selected}
                  aria-label={`Configure edge ${edge.index + 1}`}
                  style={{ cursor: "pointer" }}
                  onClick={() => onEdgeSelect(edge.index)}
                  onKeyDown={event => {
                    if (
                      event.key === "Enter" ||
                      event.key === " "
                    ) {
                      event.preventDefault();
                      onEdgeSelect(edge.index);
                    }
                  }}
                >
                  <title>
                    {`Edge ${edge.index + 1} · ${edge.lengthInches.toFixed(1)} in`}
                  </title>
                </line>
              </g>
            );
          })}
  </>);
}
