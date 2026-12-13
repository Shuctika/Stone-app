import type { CountertopDesign } from "../../types/countertop";

interface Props {
design: CountertopDesign;
}

export default function CanvasDimensions({ design }: Props) {
  return (<>
          {/* Width dimension */}

          <g
            stroke="#64748B"
            strokeWidth={0.35}
            pointerEvents="none"
          >
            <line
              x1={0}
              y1={-10}
              x2={design.width}
              y2={-10}
            />

            {[0, design.width].map(x => (
              <line
                key={x}
                x1={x}
                y1={-13}
                x2={x}
                y2={-7}
              />
            ))}
          </g>

          <text
            x={design.width / 2}
            y={-14}
            textAnchor="middle"
            fontSize={4}
            fill="#334155"
            pointerEvents="none"
          >
            {design.width}"
          </text>

          {/* Depth dimension */}

          <text
            x={design.width + 8}
            y={design.depth / 2}
            textAnchor="middle"
            fontSize={4}
            fill="#334155"
            transform={`rotate(
              90
              ${design.width + 8}
              ${design.depth / 2}
            )`}
            pointerEvents="none"
          >
            {design.depth}"
          </text>

          {/* Left leg dimension */}

          {design.shape !== "Rectangle" &&
            design.leftLeg !== null && (
              <text
                x={-10}
                y={design.leftLeg / 2}
                textAnchor="middle"
                fontSize={4}
                fill="#334155"
                transform={`rotate(
                  -90
                  -10
                  ${design.leftLeg / 2}
                )`}
                pointerEvents="none"
              >
                {design.leftLeg}"
              </text>
            )}

          {/* Right leg dimension */}

          {design.shape === "UShape" &&
            design.rightLeg !== null && (
              <text
                x={design.width + 15}
                y={design.rightLeg / 2}
                textAnchor="middle"
                fontSize={4}
                fill="#334155"
                transform={`rotate(
                  90
                  ${design.width + 15}
                  ${design.rightLeg / 2}
                )`}
                pointerEvents="none"
              >
                {design.rightLeg}"
              </text>
            )}
  </>);
}
