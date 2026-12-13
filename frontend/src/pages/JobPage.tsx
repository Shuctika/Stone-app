import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router-dom";
import {
  Alert,
  Box,
  CircularProgress,
  Stack,
} from "@mui/material";

import { getJob } from "../api";

import CountertopEditor from
  "../components/counterTopEditors/CountertopEditor";

export function JobPage() {
  const { id } = useParams();

  const jobId = Number(id);

  const validId =
    Number.isSafeInteger(jobId) && jobId > 0;

  const {
    data: job,
    isPending,
    error,
  } = useQuery({
    queryKey: ["jobs", jobId],
    queryFn: ({ signal }) => getJob(jobId, signal),
    enabled: validId,
  });

  if (!validId) {
    return (
      <Alert severity="error">
        Invalid job ID.
      </Alert>
    );
  }

  if (isPending) {
    return (
      <Box
        sx={{
          minHeight: 400,
          display: "grid",
          placeItems: "center",
        }}
      >
        <CircularProgress aria-label="Loading job" />
      </Box>
    );
  }

  return (
    <Stack>

      {job ? (
        <CountertopEditor
          key={job.id}
          job={job}
        />
      ) : (
        <Alert severity="error">
          {error?.message ?? "Job not found."}
        </Alert>
      )}
    </Stack>
  );
}
