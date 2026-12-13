import { colors } from "./colors";
import type { generateEdges } from "../../utils/geometry";
import type { EdgeConfiguration } from "../../types/countertop";
type Edges = ReturnType<typeof generateEdges>;
import type { Material } from "../../types/countertop";
import { getMaterialColor } from "../../utils/geometry";

interface Props {
gridId: string; padding: number; maxX: number; maxY: number; edges: Edges; edgeConfigurations: Map<number, EdgeConfiguration>; countertopPath: string; material: Material;
}

export default function CanvasSurface({ gridId, padding, maxX, maxY, edges, edgeConfigurations, countertopPath, material }: Props) {
  return (<>
          {/* Grid pattern */}

          <defs>
            <pattern
              id={gridId}
              width={6}
              height={6}
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 6 0 H 0 V 6"
                fill="none"
                stroke="#CBD5E1"
                strokeWidth={0.25}
              />
            </pattern>
          </defs>

          <rect
            x={-padding}
            y={-padding}
            width={maxX + padding * 2}
            height={maxY + padding * 2}
            fill={`url(#${gridId})`}
          />

          {/* Wall-facing strips */}

          {edges.map(edge => {
            const configuration =
              edgeConfigurations.get(edge.index);

            if (!configuration?.isWallFacing) {
              return null;
            }

            const thickness = 4;

            const dx = edge.end.x - edge.start.x;
            const dy = edge.end.y - edge.start.y;

            const offsetX =
              (dy / edge.lengthInches) * thickness;

            const offsetY =
              (-dx / edge.lengthInches) * thickness;

            const points = [
              edge.start,
              edge.end,
              {
                x: edge.end.x + offsetX,
                y: edge.end.y + offsetY,
              },
              {
                x: edge.start.x + offsetX,
                y: edge.start.y + offsetY,
              },
            ];

            return (
              <polygon
                key={`wall-${edge.index}`}
                points={points
                  .map(point => `${point.x},${point.y}`)
                  .join(" ")}
                fill={colors.wall}
                stroke="#64748B"
                strokeWidth={0.3}
                pointerEvents="none"
              />
            );
          })}

          {/* Countertop surface */}

          <path
            d={countertopPath}
            fill={getMaterialColor(material)}
            stroke={colors.standard}
            strokeWidth={0.5}
          />
  </>);
}
