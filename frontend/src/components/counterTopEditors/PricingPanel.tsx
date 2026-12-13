import { Alert, Box, Chip, Divider, LinearProgress, Paper, Stack, Typography } from "@mui/material";
import type { QuoteResponse } from "../../types/countertop";

interface Props {
  quote: QuoteResponse | undefined;
  canCalculate: boolean;
  isCalculating: boolean;
  hasCurrentQuote: boolean;
  isError: boolean;
  error: Error | null;
}

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const formatCurrency = (value: number) =>
  currencyFormatter.format(value);

export default function PricingPanel({ quote, canCalculate, isCalculating, hasCurrentQuote, isError, error }: Props) {
  return (
        <Paper
          variant="outlined"
          sx={{
            p: 2,
            gridColumn: { md: "1 / -1", lg: "auto" },
            position: { lg: "sticky" },
            top: { lg: 20 },
          }}
        >
          <Stack sx={{ gap: 2 }}>
            <Stack
              sx={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 1,
              }}
            >
              <Typography variant="h6">
                Live estimate
              </Typography>

              <Chip
                size="small"
                color={
                  hasCurrentQuote ? "success" : "default"
                }
                label={
                  hasCurrentQuote
                    ? "Up to date"
                    : isCalculating
                      ? "Updating..."
                      : "Draft"
                }
              />
            </Stack>

            {isCalculating && <LinearProgress />}

            {!canCalculate ? (
              <Alert severity="info">
                Complete the countertop dimensions to
                calculate a quotation.
              </Alert>
            ) : isCalculating ? (
              <Typography
                variant="body2"
                sx={{ color: "text.secondary" }}
              >
                Calculating your estimate...
              </Typography>
            ) : isError ? (
              <Alert severity="error">
                {error?.message ??
                  "Unable to calculate the quotation."}
              </Alert>
            ) : quote ? (
              <>
                {/* Geometry summary */}

                <Box
                  sx={{
                    bgcolor: "background.default",
                    borderRadius: 2,
                    p: 2,
                  }}
                >
                  <Typography
                    variant="caption"
                    sx={{ color: "text.secondary" }}
                  >
                    Surface area
                  </Typography>

                  <Typography
                    variant="h4"
                    sx={{ color: "primary.main" }}
                  >
                    {quote.geometry.areaSquareFeet.toFixed(2)}
                  </Typography>

                  <Typography
                    variant="caption"
                    sx={{ color: "text.secondary" }}
                  >
                    Square feet
                  </Typography>

                  <Divider sx={{ my: 1.5 }} />

                  <Stack
                    sx={{
                      flexDirection: "row",
                      justifyContent: "space-between",
                    }}
                  >
                    <Typography
                      variant="body2"
                      sx={{ color: "text.secondary" }}
                    >
                      Perimeter
                    </Typography>

                    <Typography
                      variant="body2"
                      sx={{ fontWeight: 600 }}
                    >
                      {quote.geometry.perimeterFeet.toFixed(2)} ft
                    </Typography>
                  </Stack>
                </Box>

                <Typography sx={{ fontWeight: 600 }}>
                  Price breakdown
                </Typography>

                {/* Quotation line items */}

                {quote.items.map((item, index) => (
                  <Stack
                    key={`${item.description}-${index}`}
                    sx={{
                      flexDirection: "row",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      gap: 1,
                    }}
                  >
                    <Box>
                      <Typography
                        variant="body2"
                        sx={{ fontWeight: 500 }}
                      >
                        {item.description}
                      </Typography>

                      <Typography
                        variant="caption"
                        sx={{ color: "text.secondary" }}
                      >
                        {Number(item.quantity.toFixed(2))}
                        {" "}
                        {item.unit}
                        {" × "}
                        {formatCurrency(item.unitPrice)}
                      </Typography>
                    </Box>

                    <Typography
                      variant="body2"
                      sx={{
                        fontWeight: 600,
                        whiteSpace: "nowrap",
                      }}
                    >
                      {formatCurrency(item.amount)}
                    </Typography>
                  </Stack>
                ))}

                <Divider />

                {/* Total */}

                <Box
                  sx={{
                    bgcolor: "#F0FDFA",
                    borderRadius: 2,
                    p: 2,
                  }}
                >
                  <Typography
                    variant="body2"
                    sx={{ color: "text.secondary" }}
                  >
                    Estimated total
                  </Typography>

                  <Typography
                    variant="h4"
                    sx={{
                      color: "primary.main",
                      fontWeight: 700,
                      overflowWrap: "anywhere",
                    }}
                  >
                    {formatCurrency(quote.total)}
                  </Typography>

                  <Typography
                    variant="caption"
                    sx={{ color: "text.secondary" }}
                  >
                    {quote.currency} · Indicative estimate
                  </Typography>
                </Box>
              </>
            ) : (
              <Typography
                variant="body2"
                sx={{ color: "text.secondary" }}
              >
                Waiting for quotation...
              </Typography>
            )}

            <Typography
              variant="caption"
              sx={{
                color: "text.secondary",
                lineHeight: 1.6,
              }}
            >
              Estimated fabrication price based on gross
              dimensions. Taxes, site-specific installation
              and additional services are excluded.
            </Typography>
          </Stack>
        </Paper>
  );
}
