using CounterQuote.Api.Data;
using CounterQuote.Api.Models;
using CounterQuote.Api.Services;
using CounterQuote.Api.DTOs;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CounterQuote.Api.Controllers;

[ApiController]
[Route("api/jobs")]
public class JobsController(
    AppDbContext db,
    PricingService pricingService
) : ControllerBase
{
    [HttpGet]
    public async Task<List<Job>> GetAll()
    {
        return await db.Jobs
            .AsNoTracking()
            .OrderByDescending(j => j.Id)
            .ToListAsync();
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<Job>> Get(int id)
    {
        var job = await db.Jobs.FindAsync(id);

        return job is null ? NotFound() : Ok(job);
    }

    [HttpPost]
    public async Task<ActionResult<Job>> Create(Job job)
    {
        try
        {
            ValidateJob(job);

            job.Id = 0;
            job.CreatedDate = DateTime.UtcNow;

            db.Jobs.Add(job);

            await db.SaveChangesAsync();

            return CreatedAtAction(
                nameof(Get),
                new { id = job.Id },
                job
            );
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult<Job>> Update(
        int id,
        Job changes
    )
    {
        var job = await db.Jobs.FindAsync(id);

        if (job is null)
            return NotFound();

        try
        {
            ValidateJob(changes);

            job.CustomerName = changes.CustomerName;
            job.Material = changes.Material;
            job.Design = changes.Design;

            await db.SaveChangesAsync();

            return Ok(job);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    private void ValidateJob(Job job)
    {
        pricingService.Calculate(new QuoteRequestDto
        {
            Material = job.Material,
            Design = job.Design
        });
    }
}