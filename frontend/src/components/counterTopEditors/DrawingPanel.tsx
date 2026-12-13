import type { ComponentProps } from "react";
import { Alert, Box, Paper } from "@mui/material";
import CountertopCanvas from "../CountertopCanvas";

type Props = ComponentProps<typeof CountertopCanvas> & { valid: boolean };

export default function DrawingPanel({ valid, ...canvasProps }: Props) {
  return (
    <Paper variant="outlined" sx={{ p: 2, minWidth: 0 }}>
      {valid ? <CountertopCanvas {...canvasProps} /> : (
        <Box sx={{ minHeight: 450, display: "grid", placeItems: "center" }}>
          <Alert severity="info">Enter valid dimensions to display the countertop.</Alert>
        </Box>
      )}
    </Paper>
  );
}
