using CounterQuote.Api.Models;

namespace CounterQuote.Api.DTOs;

public class QuoteRequestDto
{
    public string Material { get; set; } = "Granite";

    public CountertopDesign Design { get; set; } = new();
}