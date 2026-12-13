import { createTheme } from "@mui/material/styles";

export const theme = createTheme({
  palette: {
    mode: "light",

    primary: {
      main: "#0F766E",
      light: "#14B8A6",
      dark: "#115E59",
    },

    secondary: {
      main: "#334155",
    },

    background: {
      default: "#F4F6F8",
      paper: "#FFFFFF",
    },

    text: {
      primary: "#172B36",
      secondary: "#64748B",
    },
  },

  typography: {
    fontFamily: '"Inter", "Segoe UI", sans-serif',

    h4: {
      fontWeight: 700,
      letterSpacing: "-0.03em",
    },

    h5: {
      fontWeight: 700,
      letterSpacing: "-0.02em",
    },

    h6: {
      fontWeight: 600,
    },

    button: {
      textTransform: "none",
      fontWeight: 600,
    },
  },

  shape: {
    borderRadius: 10,
  },

  components: {
    MuiButton: {
      defaultProps: {
        disableElevation: true,
      },
    },

    MuiPaper: {
      defaultProps: {
        elevation: 0,
      },

      styleOverrides: {
        root: {
          backgroundImage: "none",
        },
      },
    },

    MuiTextField: {
      defaultProps: {
        size: "small",
        fullWidth: true,
      },
    },

    MuiCard: {
      styleOverrides: {
        root: {
          border: "1px solid #E2E8F0",
        },
      },
    },
  },
});