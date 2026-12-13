using CounterQuote.Api.DTOs;
using CounterQuote.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace CounterQuote.Api.Controllers;

[ApiController]
[Route("api/quotes")]
public class QuotesController(PricingService pricingService)
    : ControllerBase
{
    [HttpPost("calculate")]
    public ActionResult<QuoteResponseDto> Calculate(
        QuoteRequestDto request)
    {
        try
        {
            var quote = pricingService.Calculate(request);

            return Ok(quote);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new
            {
                message = ex.Message
            });
        }
    }
}