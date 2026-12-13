using CounterQuote.Api.Enums;

namespace CounterQuote.Api.Models;

public class CornerConfiguration
{
    public int CornerIndex { get; set; }
    public CornerTreatment Treatment { get; set; }= CornerTreatment.Square;
    public double Size { get; set; }
}