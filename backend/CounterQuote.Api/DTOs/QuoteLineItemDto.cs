namespace CounterQuote.Api.DTOs;

public class QuoteLineItemDto
{
    public string Description { get; init; } 
    public decimal Quantity { get; init; }
    public string Unit { get; init; }
    public decimal UnitPrice { get; init; }
    public decimal Amount =>
        Math.Round(
            Quantity * UnitPrice,
            2,
            MidpointRounding.AwayFromZero
        );
}