namespace CounterQuote.Api.Models.Geometry;

public class CountertopEdge
{
    public int Index { get; init; }
    public Point2D Start { get; init; }
    public Point2D End { get; init; }
    public double LengthInches { get; init; }
    public double LengthFeet => LengthInches / 12;
}