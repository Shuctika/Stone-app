import { colors } from "./colors";
import type { PointerEvent } from "react";
import type { CountertopDesign } from "../../types/countertop";

interface Props {
design: CountertopDesign; selectedSink: number | null; onSinkSelect: (index: number) => void; handleSinkPointerDown: (event: PointerEvent<SVGGElement>, index: number) => void;
}

export default function CanvasSinks({ design, selectedSink, onSinkSelect, handleSinkPointerDown }: Props) {
  return (<>
            {/* Sink cutouts */}

{design.sinks.map((sink, index) => {
  const selected = selectedSink === index;

  const inset = Math.min(
    1.5,
    sink.width / 4,
    sink.depth / 4
  );

  return (
    <g
      key={`sink-${index}`}
      role="button"
      tabIndex={0}
      aria-label={`Select sink ${index + 1}`}
      aria-pressed={selected}
      style={{ cursor: "move" }}
      onPointerDown={event =>
        handleSinkPointerDown(event, index)
      }
      onKeyDown={event => {
        if (
          event.key === "Enter" ||
          event.key === " "
        ) {
          event.preventDefault();
          onSinkSelect(index);
        }
      }}
    >
      {/* Outer sink rim */}

      <rect
        x={sink.x}
        y={sink.y}
        width={sink.width}
        height={sink.depth}
        rx={inset}
        fill={
          sink.type === "DropIn"
            ? "#94A3B8"
            : "#F8FAFC"
        }
        stroke={
          selected ? colors.selected : "#64748B"
        }
        strokeWidth={selected ? 1 : 0.5}
      />

      {/* Sink bowl */}

      <rect
        x={sink.x + inset}
        y={sink.y + inset}
        width={sink.width - inset * 2}
        height={sink.depth - inset * 2}
        rx={inset}
        fill="#CBD5E1"
        stroke="#94A3B8"
        strokeWidth={0.3}
      />

      {/* Drain */}

      <circle
        cx={sink.x + sink.width / 2}
        cy={sink.y + sink.depth / 2}
        r={Math.min(1.5, sink.width / 8, sink.depth / 8)}
        fill="#64748B"
      />

      {/* Selection outline */}

      {selected && (
        <rect
          x={sink.x - 1}
          y={sink.y - 1}
          width={sink.width + 2}
          height={sink.depth + 2}
          rx={inset}
          fill="none"
          stroke={colors.selected}
          strokeWidth={0.5}
          strokeDasharray="2 1"
          pointerEvents="none"
        />
      )}

      <title>
        {`${sink.type} sink · ${sink.width}" × ${sink.depth}"`}
      </title>
    </g>
  );
})}
  </>);
}
