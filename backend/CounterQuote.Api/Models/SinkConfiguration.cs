using CounterQuote.Api.Enums;

namespace CounterQuote.Api.Models;

public class SinkConfiguration
{
    public SinkType Type { get; set; } = SinkType.Undermount;
    public double X { get; set; }
    public double Y { get; set; }
    public double Width { get; set; } = 30;
    public double Depth { get; set; } = 18;
}