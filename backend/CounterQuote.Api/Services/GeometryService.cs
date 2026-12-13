using CounterQuote.Api.Enums;
using CounterQuote.Api.Models;
using CounterQuote.Api.Models.Geometry;

namespace CounterQuote.Api.Services;

public class GeometryService
{
    public IReadOnlyList<Point2D> GenerateVertices(
        CountertopDesign design)
    {
        ValidateDimensions(design);

        double w = design.Width;
        double d = design.Depth;
        double l = design.LeftLeg ?? 0;
        double r = design.RightLeg ?? 0;

        return design.Shape switch
        {
            CountertopShape.Rectangle =>
                new Point2D[]
                {
                    new(0, 0),
                    new(w, 0),
                    new(w, d),
                    new(0, d)
                },

            CountertopShape.LShape =>
                new Point2D[]
                {
                    new(0, 0),
                    new(w, 0),
                    new(w, d),
                    new(d, d),
                    new(d, l),
                    new(0, l)
                },

            CountertopShape.UShape =>
                new Point2D[]
                {
                    new(0, 0),
                    new(w, 0),
                    new(w, r),
                    new(w - d, r),
                    new(w - d, d),
                    new(d, d),
                    new(d, l),
                    new(0, l)
                },

            _ => throw new ArgumentException(
                "Unsupported countertop shape.")
        };
    }

    private static void ValidateDimensions(
        CountertopDesign design)
    {
        ArgumentNullException.ThrowIfNull(design);

        if (!Enum.IsDefined(design.Shape))
        {
            throw new ArgumentException(
                "Invalid countertop shape.");
        }

        if (!IsPositive(design.Width) ||
            !IsPositive(design.Depth))
        {
            throw new ArgumentException(
                "Width and depth must be positive.");
        }

        if (design.Shape == CountertopShape.Rectangle)
        {
            return;
        }

        if (design.Width <= design.Depth)
        {
            throw new ArgumentException(
                "Width must be greater than depth.");
        }

        if (design.LeftLeg is not double leftLeg ||
            !IsPositive(leftLeg) ||
            leftLeg <= design.Depth)
        {
            throw new ArgumentException(
                "Left leg must be greater than depth.");
        }

        if (design.Shape == CountertopShape.UShape)
        {
            if (design.RightLeg is not double rightLeg ||
                !IsPositive(rightLeg) ||
                rightLeg <= design.Depth)
            {
                throw new ArgumentException(
                    "Right leg must be greater than depth.");
            }

            if (design.Width <= 2 * design.Depth)
            {
                throw new ArgumentException(
                    "U-shape must have a valid opening.");
            }
        }
    }

    private static bool IsPositive(double value)
    {
        return double.IsFinite(value) && value > 0;
    }

    private static double CalculateDistance(
    Point2D start,
    Point2D end)
    {
        double dx = end.X - start.X;
        double dy = end.Y - start.Y;

        return Math.Sqrt(dx * dx + dy * dy);
    }

    public double CalculateArea(
    IReadOnlyList<Point2D> vertices)
    {
        if (vertices.Count < 3)
        {
            throw new ArgumentException(
                "A polygon requires at least three vertices.");
        }

        double sum = 0;

        for (int i = 0; i < vertices.Count; i++)
        {
            Point2D current = vertices[i];

            Point2D next =
                vertices[(i + 1) % vertices.Count];

            sum +=
                current.X * next.Y -
                current.Y * next.X;
        }

        return Math.Abs(sum) / 2;
    }

    public IReadOnlyList<CountertopEdge> GenerateEdges(
    IReadOnlyList<Point2D> vertices)
    {
        if (vertices.Count < 3)
        {
            throw new ArgumentException(
                "A polygon requires at least three vertices.");
        }

        var edges = new List<CountertopEdge>(
            vertices.Count);

        for (int i = 0; i < vertices.Count; i++)
        {
            Point2D start = vertices[i];

            Point2D end =
                vertices[(i + 1) % vertices.Count];

            edges.Add(new CountertopEdge
            {
                Index = i,
                Start = start,
                End = end,
                LengthInches =
                    CalculateDistance(start, end)
            });
        }

        return edges.AsReadOnly();
    }


    public GeometryResult Calculate(
    CountertopDesign design)
    {
        var vertices = GenerateVertices(design);

        var edges = GenerateEdges(vertices);

        double area = CalculateArea(vertices);

        double perimeter = edges.Sum(
            edge => edge.LengthInches);

        return new GeometryResult
        {
            Vertices = vertices,
            Edges = edges,
            AreaSquareInches = area,
            PerimeterInches = perimeter
        };
    }

    public void ValidateFeatures(
    CountertopDesign design,
    GeometryResult geometry)
    {
        if (design.Edges is null ||
            design.Corners is null ||
            design.Sinks is null)
        {
            throw new ArgumentException(
                "Design collections are required.");
        }

        if (design.Edges.Any(e => e is null) ||
            design.Corners.Any(c => c is null) ||
            design.Sinks.Any(s => s is null))
        {
            throw new ArgumentException(
                "Invalid design configuration.");
        }

        if (design.Edges.Any(e =>
            e.EdgeIndex < 0 ||
            e.EdgeIndex >= geometry.Edges.Count ||
            !Enum.IsDefined(e.Profile)))
        {
            throw new ArgumentException(
                "Invalid edge configuration.");
        }

        if (design.Edges
            .GroupBy(e => e.EdgeIndex)
            .Any(g => g.Count() > 1))
        {
            throw new ArgumentException(
                "Duplicate edge configuration.");
        }

        if (design.Corners.Any(c =>
            c.CornerIndex < 0 ||
            c.CornerIndex >= geometry.Vertices.Count ||
            !Enum.IsDefined(c.Treatment)))
        {
            throw new ArgumentException(
                "Invalid corner configuration.");
        }

        if (design.Corners
            .GroupBy(c => c.CornerIndex)
            .Any(g => g.Count() > 1))
        {
            throw new ArgumentException(
                "Duplicate corner configuration.");
        }

        foreach (var corner in design.Corners)
        {
            if (corner.Treatment == CornerTreatment.Square)
                continue;

            if (!IsPositive(corner.Size))
            {
                throw new ArgumentException(
                    "Corner size must be positive.");
            }

            int count = geometry.Vertices.Count;
            int index = corner.CornerIndex;

            var previous =
                geometry.Vertices[(index - 1 + count) % count];

            var current = geometry.Vertices[index];

            var next =
                geometry.Vertices[(index + 1) % count];

            double cross =
                (current.X - previous.X) *
                (next.Y - current.Y) -
                (current.Y - previous.Y) *
                (next.X - current.X);

            if (cross <= 0)
            {
                throw new ArgumentException(
                    "Only outside corners can be customized.");
            }

            double maxSize = Math.Min(
                CalculateDistance(previous, current),
                CalculateDistance(current, next)
            ) / 2;

            if (corner.Size > maxSize)
            {
                throw new ArgumentException(
                    "Corner size is too large.");
            }
        }

        foreach (var sink in design.Sinks)
        {
            if (!Enum.IsDefined(sink.Type) ||
                !IsSinkInside(design, sink))
            {
                throw new ArgumentException(
                    "Sink must fit inside the countertop.");
            }
        }

        for (int i = 0; i < design.Sinks.Count; i++)
        {
            for (int j = i + 1; j < design.Sinks.Count; j++)
            {
                var a = design.Sinks[i];
                var b = design.Sinks[j];

                bool overlaps =
                    a.X < b.X + b.Width &&
                    a.X + a.Width > b.X &&
                    a.Y < b.Y + b.Depth &&
                    a.Y + a.Depth > b.Y;

                if (overlaps)
                {
                    throw new ArgumentException(
                        "Sink cutouts cannot overlap.");
                }
            }
        }
    }

    private static bool IsSinkInside(
    CountertopDesign design,
    SinkConfiguration sink)
    {
        if (!double.IsFinite(sink.X) ||
            !double.IsFinite(sink.Y) ||
            !IsPositive(sink.Width) ||
            !IsPositive(sink.Depth))
        {
            return false;
        }

        // Demonstration clearance, not an industry guarantee.
        const double clearance = 1.5;

        double x1 = sink.X - clearance;
        double y1 = sink.Y - clearance;

        double x2 = sink.X + sink.Width + clearance;
        double y2 = sink.Y + sink.Depth + clearance;

        bool Fits(double x, double y,
                  double width, double depth)
        {
            return x1 >= x &&
                   y1 >= y &&
                   x2 <= x + width &&
                   y2 <= y + depth;
        }

        bool fitsTop = Fits(
            0, 0,
            design.Width,
            design.Depth
        );

        bool fitsLeft =
            design.Shape != CountertopShape.Rectangle &&
            Fits(
                0, 0,
                design.Depth,
                design.LeftLeg ?? 0
            );

        bool fitsRight =
            design.Shape == CountertopShape.UShape &&
            Fits(
                design.Width - design.Depth,
                0,
                design.Depth,
                design.RightLeg ?? 0
            );

        return fitsTop || fitsLeft || fitsRight;
    }
}