import {
  Box,
  Stack,
  Typography,
  TextField,
  MenuItem,
  ToggleButton,
  ToggleButtonGroup,
  Divider,
  Chip,
} from "@mui/material";

import type {
  EdgeConfiguration,
  EdgeProfile,
} from "../../types/countertop";

interface Props {
  edgeIndex: number;
  lengthInches: number;
  configuration: EdgeConfiguration;
  onChange: (configuration: EdgeConfiguration) => void;
}

const profiles: {
  value: EdgeProfile;
  label: string;
  rate: number;
}[] = [
  {
    value: "Straight",
    label: "Straight",
    rate: 0,
  },
  {
    value: "Beveled",
    label: "Beveled",
    rate: 8,
  },
  {
    value: "Bullnose",
    label: "Bullnose",
    rate: 15,
  },
  {
    value: "Ogee",
    label: "Ogee",
    rate: 22,
  },
];

export default function EdgeEditor({
  edgeIndex,
  lengthInches,
  configuration,
  onChange,
}: Props) {
  const lengthFeet = lengthInches / 12;

  return (
    <Stack spacing={2}>
      <Stack
      sx={{direction:"row",
        alignItems:"center",
        justifyContent:"space-between"}}
        
      >
        <Typography sx={{fontWeight:600}}>
          Edge finishing
        </Typography>

        <Chip
          label={`Edge ${edgeIndex + 1}`}
          color="primary"
          size="small"
          variant="outlined"
        />
      </Stack>

      <Box>
        <Typography
          variant="caption"
          color="text.secondary"
        >
          Selected edge length
        </Typography>

        <Typography variant="h6">
          {lengthInches.toFixed(1)} in
        </Typography>

        <Typography
          variant="caption"
          color="text.secondary"
        >
          {lengthFeet.toFixed(2)} linear ft
        </Typography>
      </Box>

      <ToggleButtonGroup
        exclusive
        fullWidth
        size="small"
        color="primary"
        value={
          configuration.isWallFacing
            ? "wall"
            : "exposed"
        }
        onChange={(_, value) => {
          if (!value) return;

          onChange({
            ...configuration,
            isWallFacing: value === "wall",
          });
        }}
      >
        <ToggleButton value="wall">
          Wall-facing
        </ToggleButton>

        <ToggleButton value="exposed">
          Exposed
        </ToggleButton>
      </ToggleButtonGroup>

      {!configuration.isWallFacing ? (
        <TextField
          select
          fullWidth
          label="Finishing profile"
          value={configuration.profile}
          onChange={(event) =>
            onChange({
              ...configuration,
              profile: event.target.value as EdgeProfile,
            })
          }
        >
          {profiles.map((profile) => (
            <MenuItem
              key={profile.value}
              value={profile.value}
            >
              {profile.label}
              {" — "}
              {profile.rate === 0
                ? "Included"
                : `+$${profile.rate}/ft`}
            </MenuItem>
          ))}
        </TextField>
      ) : (
        <Typography
          variant="body2"
          color="text.secondary"
        >
          This edge sits against a wall.
          Decorative finishing is not charged.
        </Typography>
      )}

      <Divider />

      <Typography
        variant="caption"
        color="text.secondary"
      >
        Edge finishing charges are based on
        the exposed linear length.
      </Typography>
    </Stack>
  );
}