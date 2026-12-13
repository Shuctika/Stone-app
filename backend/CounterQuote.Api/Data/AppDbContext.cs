using System.Text.Json;
using System.Text.Json.Serialization;
using CounterQuote.Api.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.ChangeTracking;

namespace CounterQuote.Api.Data;

public class AppDbContext(
    DbContextOptions<AppDbContext> options
) : DbContext(options)
{
    private static readonly JsonSerializerOptions JsonOptions =
        new(JsonSerializerDefaults.Web)
        {
            Converters = { new JsonStringEnumConverter() }
        };

    public DbSet<Job> Jobs => Set<Job>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        var job = modelBuilder.Entity<Job>();

        job.Property(j => j.CreatedDate)
            .HasConversion(
                v => v,
                v => DateTime.SpecifyKind(v, DateTimeKind.Utc)
            );

        var comparer = new ValueComparer<CountertopDesign>(
            (a, b) => Serialize(a) == Serialize(b),
            v => Serialize(v).GetHashCode(),
            v => Deserialize(Serialize(v))
        );

        job.Property(j => j.Design)
            .HasConversion(
                v => Serialize(v),
                v => Deserialize(v)
            )
            .HasColumnType("TEXT")
            .Metadata.SetValueComparer(comparer);
    }

    private static string Serialize(CountertopDesign? design)
        => JsonSerializer.Serialize(design, JsonOptions);

    private static CountertopDesign Deserialize(string json)
    {
        if (string.IsNullOrWhiteSpace(json))
            return new CountertopDesign();

        return JsonSerializer.Deserialize<CountertopDesign>(
            json, JsonOptions
        ) ?? new CountertopDesign();
    }
}