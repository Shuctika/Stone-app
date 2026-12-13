namespace CounterQuote.Api.Models.Geometry;

public class GeometryResult
{
    public IReadOnlyList<Point2D> Vertices { get; init; }= Array.Empty<Point2D>();
    public IReadOnlyList<CountertopEdge> Edges { get; init; }= Array.Empty<CountertopEdge>();
    public double AreaSquareInches { get; init; }
    public double AreaSquareFeet =>AreaSquareInches / 144;
    public double PerimeterInches { get; init; }
    public double PerimeterFeet => PerimeterInches / 12;
}