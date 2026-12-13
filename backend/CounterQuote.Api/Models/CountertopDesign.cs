using CounterQuote.Api.Enums;

namespace CounterQuote.Api.Models;

public class CountertopDesign
{
    public CountertopShape Shape { get; set; }= CountertopShape.Rectangle;
    public double Width { get; set; } = 120;
    public double Depth { get; set; } = 25.5;
    public double? LeftLeg { get; set; }
    public double? RightLeg { get; set; }
    public List<EdgeConfiguration> Edges { get; set; }= new();
    public List<CornerConfiguration> Corners { get; set; } = new();
    public List<SinkConfiguration> Sinks { get; set; }= new();
}