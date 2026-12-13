using CounterQuote.Api.Controllers;
using CounterQuote.Api.Data;
using CounterQuote.Api.Models;
using CounterQuote.Api.Services;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;

namespace CounterQuote.Api.Tests;

public class JobsControllerTests : IDisposable
{
    private readonly SqliteConnection _connection = new("Data Source=:memory:");

    public JobsControllerTests()
    {
        _connection.Open();
        using AppDbContext db = CreateDb();
        db.Database.Migrate();
    }

    public void Dispose() => _connection.Dispose();

    private AppDbContext CreateDb() => new(new DbContextOptionsBuilder<AppDbContext>().UseSqlite(_connection).Options);

    private static JobsController CreateController(AppDbContext db) =>
        new(db, new PricingService(new GeometryService()));

    [Fact]
    public async Task Created_job_can_be_read_back()
    {
        using (AppDbContext db = CreateDb())
            await CreateController(db).Create(new Job { CustomerName = "Rivera", Material = "Quartz" });

        using AppDbContext readDb = CreateDb();
        Job job = Assert.Single(await CreateController(readDb).GetAll());
        Assert.Equal("Rivera", job.CustomerName);
        Assert.Equal("Quartz", job.Material);
    }

    [Fact]
    public async Task Updating_a_job_saves_the_changes_and_keeps_its_created_date()
    {
        using AppDbContext db = CreateDb();
        db.Jobs.Add(new Job { CustomerName = "Rivera", Material = "Quartz", CreatedDate = new DateTime(2026, 1, 2) });
        db.SaveChanges();
        int id = db.Jobs.Single().Id;

        await CreateController(db).Update(id, new Job { CustomerName = "Rivera", Material = "Marble" });

        using AppDbContext readDb = CreateDb();
        Job job = readDb.Jobs.Single();
        Assert.Equal("Marble", job.Material);
        Assert.Equal(new DateTime(2026, 1, 2), job.CreatedDate);
    }
}
