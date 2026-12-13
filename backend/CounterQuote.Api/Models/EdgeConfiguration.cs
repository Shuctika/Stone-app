using CounterQuote.Api.Enums;

namespace CounterQuote.Api.Models;

public class EdgeConfiguration
{
    public int EdgeIndex { get; set; }

    public EdgeProfile Profile { get; set; }
        = EdgeProfile.Straight;

    public bool IsWallFacing { get; set; }
}