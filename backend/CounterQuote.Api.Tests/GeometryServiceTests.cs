using CounterQuote.Api.Enums;
using CounterQuote.Api.Models;
using CounterQuote.Api.Services;
using Xunit;

namespace CounterQuote.Api.Tests;

public class GeometryServiceTests
{
    private readonly GeometryService _service = new();

    [Fact]
    public void Rectangle_HasCorrectGeometry()
    {
        var design = new CountertopDesign
        {
            Shape = CountertopShape.Rectangle,
            Width = 120,
            Depth = 24
        };

        var result = _service.Calculate(design);

        Assert.Equal(4, result.Vertices.Count);

        Assert.Equal(4, result.Edges.Count);

        Assert.Equal(20, result.AreaSquareFeet, 6);

        Assert.Equal(24, result.PerimeterFeet, 6);
    }

    [Fact]
    public void LShape_HasCorrectArea()
    {
        var design = new CountertopDesign
        {
            Shape = CountertopShape.LShape,
            Width = 120,
            Depth = 24,
            LeftLeg = 84
        };

        var result = _service.Calculate(design);

        Assert.Equal(6, result.Vertices.Count);

        Assert.Equal(30, result.AreaSquareFeet, 6);
    }

    [Fact]
    public void UShape_HasCorrectArea()
    {
        var design = new CountertopDesign
        {
            Shape = CountertopShape.UShape,
            Width = 120,
            Depth = 24,
            LeftLeg = 84,
            RightLeg = 72
        };

        var result = _service.Calculate(design);

        Assert.Equal(8, result.Vertices.Count);

        Assert.Equal(38, result.AreaSquareFeet, 6);
    }

    [Fact]
    public void NegativeWidth_IsRejected()
    {
        var design = new CountertopDesign
        {
            Width = -120,
            Depth = 24
        };

        Assert.Throws<ArgumentException>(
            () => _service.Calculate(design));
    }

    [Fact]
    public void UShape_WithoutOpening_IsRejected()
    {
        var design = new CountertopDesign
        {
            Shape = CountertopShape.UShape,
            Width = 48,
            Depth = 24,
            LeftLeg = 84,
            RightLeg = 72
        };

        Assert.Throws<ArgumentException>(
            () => _service.Calculate(design));
    }

    [Fact]
    public void LShape_WithoutLeftLeg_IsRejected()
    {
        var design = new CountertopDesign
        {
            Shape = CountertopShape.LShape,
            Width = 120,
            Depth = 24,
            LeftLeg = null
        };

        Assert.Throws<ArgumentException>(
            () => _service.Calculate(design));
    }
}