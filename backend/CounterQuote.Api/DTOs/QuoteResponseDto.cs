using CounterQuote.Api.Models.Geometry;

namespace CounterQuote.Api.DTOs;

public class QuoteResponseDto
{
    public GeometryResult Geometry { get; init; }
        = new();
    public List<QuoteLineItemDto> Items { get; init; }
        = new();
    public string Currency { get; init; } = "USD";
    public decimal Total =>
        Items.Sum(item => item.Amount);
}