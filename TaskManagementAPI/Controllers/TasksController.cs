using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TaskManagementAPI.Data;
using TaskManagementAPI.Models;

namespace TaskManagementAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class TasksController : ControllerBase
    {
        public sealed record TasksDashboardDto(int TotalTasks, int CompletedTasks, int PendingTasks);
        public sealed record UpdateTaskStatusRequest(string Status);
        public sealed record TaskSummaryDto(int Id, string Title, string SummaryLine1, string SummaryLine2);
        public sealed record CreateTaskRequest(
            string Title,
            string? Description,
            TaskPriority Priority,
            string Status,
            string? AssignedTo,
            DateTime? DueDate
        );
        public sealed record UpdateTaskRequest(
            string Title,
            string? Description,
            TaskPriority Priority,
            string Status,
            string? AssignedTo,
            DateTime? DueDate
        );

        private readonly AppDbContext _db;

        public TasksController(AppDbContext db)
        {
            _db = db;
        }

        // GET /api/tasks/{id}/summary
        // Simulated "AI" summarization (no external API)
        [HttpGet("{id:int}/summary")]
        public async Task<ActionResult<TaskSummaryDto>> GetTaskSummary(int id, CancellationToken cancellationToken)
        {
            var task = await _db.Tasks
                .AsNoTracking()
                .FirstOrDefaultAsync(t => t.Id == id && !t.IsDeleted, cancellationToken);

            if (task is null)
            {
                return NotFound();
            }

            var (line1, line2) = SummarizeToTwoLines(task.Title, task.Description);
            return Ok(new TaskSummaryDto(task.Id, task.Title, line1, line2));
        }

        // PATCH /api/tasks/{id}/status
        // Allowed transitions: New -> In Progress -> Completed
        [HttpPatch("{id:int}/status")]
        public async Task<IActionResult> UpdateTaskStatus(int id, [FromBody] UpdateTaskStatusRequest request, CancellationToken cancellationToken)
        {
            var newStatus = NormalizeStatus(request.Status);
            if (newStatus is null)
            {
                return BadRequest("Invalid status. Allowed values: New, In Progress, Completed.");
            }

            var task = await _db.Tasks.FirstOrDefaultAsync(t => t.Id == id && !t.IsDeleted, cancellationToken);
            if (task is null)
            {
                return NotFound();
            }

            var currentStatus = NormalizeStatus(task.Status) ?? "New";
            if (!IsValidTransition(currentStatus, newStatus))
            {
                return BadRequest($"Invalid status transition: '{currentStatus}' -> '{newStatus}'. Allowed transitions: New -> In Progress -> Completed.");
            }

            task.Status = newStatus;
            await _db.SaveChangesAsync(cancellationToken);
            return NoContent();
        }

        // GET /api/tasks/dashboard
        [HttpGet("dashboard")]
        public async Task<ActionResult<TasksDashboardDto>> GetDashboard(CancellationToken cancellationToken)
        {
            var baseQuery = _db.Tasks.AsNoTracking().Where(t => !t.IsDeleted);

            var totalTasks = await baseQuery.CountAsync(cancellationToken);
            var completedTasks = await baseQuery.CountAsync(t => t.Status == "Completed", cancellationToken);
            var pendingTasks = totalTasks - completedTasks;

            return Ok(new TasksDashboardDto(totalTasks, completedTasks, pendingTasks));
        }

        // GET /api/tasks (exclude soft deleted tasks)
        [HttpGet]
        public async Task<ActionResult<List<TaskItem>>> GetTasks(CancellationToken cancellationToken)
        {
            try
            {
                var tasks = await _db.Tasks
                    .AsNoTracking()
                    .Where(t => !t.IsDeleted)
                    .OrderByDescending(t => t.Id)
                    .ToListAsync(cancellationToken);

                return Ok(tasks);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = $"Error retrieving tasks: {ex.Message}" });
            }
        }

        // POST /api/tasks (create task)
        [HttpPost]
        public async Task<ActionResult<TaskItem>> CreateTask([FromBody] CreateTaskRequest request, CancellationToken cancellationToken)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            if (string.IsNullOrWhiteSpace(request.Title))
            {
                return BadRequest("Title is required.");
            }

            // Normalize status
            var normalizedStatus = NormalizeStatus(request.Status);
            if (normalizedStatus is null)
            {
                return BadRequest("Invalid status. Allowed values: New, In Progress, Completed.");
            }

            var task = new TaskItem
            {
                Title = request.Title.Trim(),
                Description = string.IsNullOrWhiteSpace(request.Description) ? null : request.Description.Trim(),
                Priority = request.Priority,
                Status = normalizedStatus,
                AssignedTo = string.IsNullOrWhiteSpace(request.AssignedTo) ? null : request.AssignedTo.Trim(),
                DueDate = request.DueDate,
                IsDeleted = false
            };

            try
            {
                _db.Tasks.Add(task);
                await _db.SaveChangesAsync(cancellationToken);

                return Created($"/api/tasks/{task.Id}", task);
            }
            catch (DbUpdateException ex)
            {
                return BadRequest(new { message = $"Failed to create task: {ex.InnerException?.Message ?? ex.Message}" });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = $"An error occurred while creating the task: {ex.Message}" });
            }
        }

        // PUT /api/tasks/{id} (edit task)
        [HttpPut("{id:int}")]
        public async Task<ActionResult<TaskItem>> UpdateTask(int id, [FromBody] UpdateTaskRequest updated, CancellationToken cancellationToken)
        {
            var existing = await _db.Tasks.FirstOrDefaultAsync(t => t.Id == id && !t.IsDeleted, cancellationToken);
            if (existing is null)
            {
                return NotFound();
            }

            if (string.IsNullOrWhiteSpace(updated.Title))
            {
                return BadRequest("Title is required.");
            }

            var newStatus = NormalizeStatus(updated.Status);
            if (newStatus is null)
            {
                return BadRequest("Invalid status. Allowed values: New, In Progress, Completed.");
            }

            var currentStatus = NormalizeStatus(existing.Status) ?? "New";
            if (!IsValidTransition(currentStatus, newStatus))
            {
                return BadRequest($"Invalid status transition: '{currentStatus}' -> '{newStatus}'. Allowed transitions: New -> In Progress -> Completed.");
            }

            existing.Title = updated.Title.Trim();
            existing.Description = string.IsNullOrWhiteSpace(updated.Description) ? null : updated.Description.Trim();
            existing.Priority = updated.Priority;
            existing.Status = newStatus;
            existing.AssignedTo = string.IsNullOrWhiteSpace(updated.AssignedTo) ? null : updated.AssignedTo.Trim();
            existing.DueDate = updated.DueDate;

            await _db.SaveChangesAsync(cancellationToken);
            return Ok(existing);
        }

        // DELETE /api/tasks/{id} (soft delete)
        [HttpDelete("{id:int}")]
        public async Task<IActionResult> DeleteTask(int id, CancellationToken cancellationToken)
        {
            var existing = await _db.Tasks.FirstOrDefaultAsync(t => t.Id == id && !t.IsDeleted, cancellationToken);
            if (existing is null)
            {
                return NotFound();
            }

            existing.IsDeleted = true;
            await _db.SaveChangesAsync(cancellationToken);

            return NoContent();
        }

        private static string? NormalizeStatus(string? status)
        {
            if (string.IsNullOrWhiteSpace(status))
            {
                return null;
            }

            var s = status.Trim();

            if (s.Equals("New", StringComparison.OrdinalIgnoreCase)) return "New";
            if (s.Equals("In Progress", StringComparison.OrdinalIgnoreCase)) return "In Progress";
            if (s.Equals("InProgress", StringComparison.OrdinalIgnoreCase)) return "In Progress";
            if (s.Equals("Completed", StringComparison.OrdinalIgnoreCase)) return "Completed";

            return null;
        }

        private static bool IsValidTransition(string currentStatus, string newStatus)
        {
            if (string.Equals(currentStatus, newStatus, StringComparison.OrdinalIgnoreCase))
            {
                return true;
            }

            return currentStatus switch
            {
                "New" => newStatus == "In Progress",
                "In Progress" => newStatus == "Completed",
                "Completed" => false,
                _ => false
            };
        }

        private static (string Line1, string Line2) SummarizeToTwoLines(string title, string? description)
        {
            var text = string.IsNullOrWhiteSpace(description) ? title : $"{title}. {description}";
            text = text.Replace("\r", " ").Replace("\n", " ").Trim();

            // Light heuristic summarizer:
            // - Prefer splitting by sentence-ish boundaries.
            // - Keep each line short-ish and readable.
            const int maxCharsPerLine = 110;

            var parts = text
                .Split(new[] { ". ", ".\t", ".\u00A0", "! ", "? ", "; " }, StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
                .Where(p => p.Length > 0)
                .ToList();

            if (parts.Count == 0)
            {
                return ("No summary available.", string.Empty);
            }

            var line1 = Truncate(parts[0], maxCharsPerLine);
            var remaining = parts.Count > 1 ? string.Join(". ", parts.Skip(1)) : string.Empty;

            if (string.IsNullOrWhiteSpace(remaining) && parts[0].Length > maxCharsPerLine)
            {
                // If first sentence was long and we truncated, create a second line from the remainder of the original.
                var rest = parts[0].Substring(Math.Min(parts[0].Length, maxCharsPerLine)).Trim();
                var line2FromRest = string.IsNullOrWhiteSpace(rest) ? string.Empty : Truncate(rest, maxCharsPerLine);
                return (line1, line2FromRest);
            }

            var line2 = string.IsNullOrWhiteSpace(remaining)
                ? string.Empty
                : Truncate(remaining, maxCharsPerLine);

            return (line1, line2);
        }

        private static string Truncate(string value, int maxChars)
        {
            if (value.Length <= maxChars)
            {
                return value;
            }

            var cut = value[..maxChars].TrimEnd();
            return cut.EndsWith("…", StringComparison.Ordinal) ? cut : $"{cut}…";
        }
    }
}
