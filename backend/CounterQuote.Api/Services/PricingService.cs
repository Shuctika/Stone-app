using CounterQuote.Api.DTOs;
using CounterQuote.Api.Models.Geometry;

namespace CounterQuote.Api.Services;

public class PricingService(GeometryService geometryService)
{
    public QuoteResponseDto Calculate(QuoteRequestDto request)
    {
        var design = request.Design;

        GeometryResult geometry =
            geometryService.Calculate(design);

        geometryService.ValidateFeatures(
            design, geometry);

        var items = new List<QuoteLineItemDto>();

        // 1. Base countertop price
        items.Add(new QuoteLineItemDto
        {
            Description = $"{request.Material} countertop",

            Quantity = (decimal)geometry.AreaSquareFeet,

            Unit = "sq ft",

            UnitPrice = PricingCatalog.GetMaterialRate(
                request.Material)
        });

        // 2. Decorative edge charges
        foreach (var edge in design.Edges)
        {
            if (edge.IsWallFacing)
                continue;

            decimal rate =
                PricingCatalog.GetEdgeRate(edge.Profile);

            if (rate == 0)
                continue;

            var actualEdge =
                geometry.Edges[edge.EdgeIndex];

            items.Add(new QuoteLineItemDto
            {
                Description =
                    $"{edge.Profile} - Edge {edge.EdgeIndex + 1}",

                Quantity = (decimal)actualEdge.LengthFeet,

                Unit = "linear ft",

                UnitPrice = rate
            });
        }

        // 3. Corner fabrication charges
        foreach (var corner in design.Corners)
        {
            decimal rate =
                PricingCatalog.GetCornerRate(
                    corner.Treatment);

            if (rate == 0)
                continue;

            items.Add(new QuoteLineItemDto
            {
                Description =
                    $"{corner.Treatment} corner " +
                    $"{corner.CornerIndex + 1}",

                Quantity = 1,

                Unit = "each",

                UnitPrice = rate
            });
        }

        // 4. Sink cutout charges
        foreach (var sink in design.Sinks)
        {
            items.Add(new QuoteLineItemDto
            {
                Description = $"{sink.Type} sink cutout",

                Quantity = 1,

                Unit = "each",

                UnitPrice =
                    PricingCatalog.GetSinkRate(sink.Type)
            });
        }

        return new QuoteResponseDto
        {
            Geometry = geometry,
            Items = items
        };
    }
}