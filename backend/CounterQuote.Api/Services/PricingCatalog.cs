using CounterQuote.Api.Enums;

namespace CounterQuote.Api.Services;

public static class PricingCatalog
{
    public static decimal GetMaterialRate(string material)
    {
        return material?.Trim().ToLowerInvariant() switch
        {
            "granite" => 65m,
            "quartz" => 75m,
            "marble" => 95m,

            _ => throw new ArgumentException(
                "Unsupported material.")
        };
    }

    public static decimal GetEdgeRate(EdgeProfile profile)
    {
        return profile switch
        {
            EdgeProfile.Straight => 0m,
            EdgeProfile.Beveled => 8m,
            EdgeProfile.Bullnose => 15m,
            EdgeProfile.Ogee => 22m,

            _ => throw new ArgumentException(
                "Unsupported edge profile.")
        };
    }

    public static decimal GetCornerRate(
        CornerTreatment treatment)
    {
        return treatment switch
        {
            CornerTreatment.Square => 0m,
            CornerTreatment.Rounded => 30m,
            CornerTreatment.Clipped => 25m,

            _ => throw new ArgumentException(
                "Unsupported corner treatment.")
        };
    }

    public static decimal GetSinkRate(SinkType type)
    {
        return type switch
        {
            SinkType.DropIn => 125m,
            SinkType.Undermount => 200m,

            _ => throw new ArgumentException(
                "Unsupported sink type.")
        };
    }
}