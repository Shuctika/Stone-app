import { useQuery } from "@tanstack/react-query";

import { calculateQuote } from "../api";

import { useDebounce } from "./useDebounce";

import type {
  CountertopDesign,
  Material,
} from "../types/countertop";

export function useQuote(
  design: CountertopDesign,
  material: Material,
  enabled = true
) {
  const debouncedDesign = useDebounce(design, 300);

  const isDebouncing = design !== debouncedDesign;

  const query = useQuery({
    queryKey: [
      "quote",
      material,
      debouncedDesign,
    ],

    queryFn: ({ signal }) =>
      calculateQuote(
        {
          material,
          design: debouncedDesign,
        },
        signal
      ),

    enabled: enabled && !isDebouncing,

    staleTime: 60_000,

    gcTime: 60_000,

    retry: false,
  });

  return {
    ...query,
    isDebouncing,
  };
}