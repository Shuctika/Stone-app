import { Stack, Box, Typography } from "@mui/material";
import { colors } from "./colors";
const legend = [
  { label: "Standard edge", color: colors.standard },
  { label: "Premium edge", color: colors.premium },
  { label: "Wall-facing", color: colors.wall },
  { label: "Selected", color: colors.selected },
];

export default function CanvasLegend() { return (<>
      {/* Legend */}

      <Stack
        sx={{
          flexDirection: "row",
          flexWrap: "wrap",
          gap: 2,
        }}
      >
        {legend.map(item => (
          <Stack
            key={item.label}
            sx={{
              flexDirection: "row",
              alignItems: "center",
              gap: 0.7,
            }}
          >
            <Box
              sx={{
                width: 14,
                height: 3,
                borderRadius: 1,
                bgcolor: item.color,
              }}
            />

            <Typography
              variant="caption"
              sx={{ color: "text.secondary" }}
            >
              {item.label}
            </Typography>
          </Stack>
        ))}
      </Stack>

      {/* User instructions */}

      <Typography
        variant="caption"
        sx={{
          color: "text.secondary",
          lineHeight: 1.6,
        }}
      >
        Click an edge to customize its finish.
        Select a corner to change its treatment.
        Drag square handles to resize dimensions
        or the selected corner's white handle
        to adjust its size. Drag sinks to reposition them.
      </Typography>
</>);
}
