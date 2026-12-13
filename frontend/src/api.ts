import type {
  CountertopDesign,
  QuoteRequest,
  QuoteResponse,
} from "./types/countertop";

export interface Job {
  id: number;
  customerName: string;
  material: string;
  createdDate: string;
  design: CountertopDesign;
}

export type NewJob = Pick<
  Job,
  "customerName" | "material"
>;

async function request<T>(
  path: string,
  method = "GET",
  body?: unknown,
  signal?: AbortSignal
): Promise<T> {
  const response = await fetch(path, {
    method,

    signal,

    headers:
      body !== undefined
        ? { "Content-Type": "application/json" }
        : undefined,

    body:
      body !== undefined
        ? JSON.stringify(body)
        : undefined,
  });

  if (!response.ok) {
    const problem = await response
      .json()
      .catch(() => null);

    const reasons = problem?.errors
      ? Object.values(problem.errors)
          .flat()
          .join(" ")
      : "";

    throw new Error(
      reasons ||
        problem?.message ||
        problem?.detail ||
        problem?.title ||
        `Request failed (${response.status})`
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json();
}

export const getJobs = (signal?: AbortSignal) =>
  request<Job[]>("/api/jobs", "GET", undefined, signal);

export const getJob = (
  id: number,
  signal?: AbortSignal
) =>
  request<Job>(
    `/api/jobs/${id}`,
    "GET",
    undefined,
    signal
  );

export const createJob = (job: NewJob) =>
  request<Job>("/api/jobs", "POST", job);

export const updateJob = (job: Job) =>
  request<Job>(
    `/api/jobs/${job.id}`,
    "PUT",
    job
  );

export const calculateQuote = (
  quote: QuoteRequest,
  signal?: AbortSignal
) =>
  request<QuoteResponse>(
    "/api/quotes/calculate",
    "POST",
    quote,
    signal
  );