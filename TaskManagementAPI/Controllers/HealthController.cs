using Microsoft.AspNetCore.Mvc;
using System;

namespace TaskManagementAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class HealthController : ControllerBase
    {
        [HttpGet]
        public IActionResult Get()
        {
            return Ok(new { status = "ok", message = "API is running", timestamp = DateTime.UtcNow });
        }
    }
}
