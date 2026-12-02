using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using Task_Management_Tool_Backend.Data;
using Task_Management_Tool_Backend.Models;

namespace Task_Management_Tool_Backend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class TasksController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public TasksController(ApplicationDbContext context)
        {
            _context = context;
        }

        private Guid GetUserId()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value
                           ?? User.FindFirst("sub")?.Value
                           ?? User.FindFirst("nameid")?.Value;

            if (string.IsNullOrEmpty(userIdClaim) || !Guid.TryParse(userIdClaim, out Guid userId))
                throw new UnauthorizedAccessException("Invalid or missing User ID in token.");

            return userId;
        }

        // ==========================================
        // GET: api/tasks
        // ==========================================
        [HttpGet]
        public async Task<IActionResult> GetTasks()
        {
            try
            {
                var userId = GetUserId();
                var isAdmin = User.IsInRole("admin");

                var query = _context.Tasks
                    .Include(t => t.Assignee)
                    .Include(t => t.WorkSteps)
                    .Include(t => t.Challenges)
                    .Include(t => t.Submission)
                    .AsQueryable();

                if (!isAdmin)
                    query = query.Where(t => t.AssigneeId == userId);

                var tasks = await query.OrderByDescending(t => t.CreatedAt).ToListAsync();

                var result = tasks.Select(t => new
                {
                    t.Id,
                    t.Title,
                    t.Description,
                    t.Priority,
                    t.Status,
                    t.DueDate,
                    t.CreatedAt,
                    Assignee = t.Assignee != null ? new { t.Assignee.Id, t.Assignee.FirstName, t.Assignee.LastName, t.Assignee.Email } : null,
                    WorkSteps = t.WorkSteps.Select(s => new { s.Id, s.Title, s.IsDone }).ToList(),
                    Challenges = t.Challenges.Select(c => new { c.Id, c.Problem, c.Impact, c.Status }).ToList(),
                    Submission = t.Submission != null ? new { t.Submission.Id, t.Submission.Links, t.Submission.Files, t.Submission.SubmittedAt } : null
                });

                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = ex.Message, inner = ex.InnerException?.Message });
            }
        }

        // ==========================================
        // POST: api/tasks (Admin Only)
        // ==========================================
        [HttpPost]
        [Authorize(Roles = "admin")]
        public async Task<IActionResult> CreateTask([FromBody] CreateTaskDto dto)
        {
            try
            {
                var task = new TaskItem
                {
                    Title = dto.Title,
                    Description = dto.Description,
                    Priority = dto.Priority,
                    DueDate = dto.DueDate,
                    AssigneeId = dto.AssigneeId,
                    Status = "Pending",
                    CreatedAt = DateTime.UtcNow
                };

                if (dto.WorkSteps != null && dto.WorkSteps.Any())
                {
                    task.WorkSteps = dto.WorkSteps.Select(s => new TaskStep { Title = s, IsDone = false }).ToList();
                }

                _context.Tasks.Add(task);
                AddNotification(dto.AssigneeId, "New Task Assigned", $"You have been assigned: {task.Title}", "task_assigned");
                await _context.SaveChangesAsync();

                return Ok(new { message = "Task created successfully", taskId = task.Id });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Failed to create task", error = ex.Message });
            }
        }

        // ==========================================
        // GET: api/tasks/users (Admin Dropdown)
        // ==========================================
        [HttpGet("users")]
        [Authorize(Roles = "admin")]
        public async Task<IActionResult> GetUsersForDropdown()
        {
            var users = await _context.Users
                .Where(u => u.Role == "user")
                .Select(u => new { u.Id, Name = u.FirstName + " " + u.LastName })
                .ToListAsync();
            return Ok(users);
        }

        // ==========================================
        // POST: api/tasks/{id}/steps (Add Step)
        // ==========================================
        [HttpPost("{id}/steps")]
        public async Task<IActionResult> AddStep(Guid id, [FromBody] AddStepDto dto)
        {
            var task = await _context.Tasks.FindAsync(id);
            if (task == null) return NotFound(new { message = "Task not found" });

            var step = new TaskStep
            {
                TaskItemId = id,
                Title = dto.Title,
                IsDone = false
            };
            _context.TaskSteps.Add(step);
            await _context.SaveChangesAsync();
            return Ok(step);
        }

        // ==========================================
        // PUT: api/tasks/{id}/steps/{stepId} (Toggle Step)
        // ==========================================
        [HttpPut("{id}/steps/{stepId}")]
        public async Task<IActionResult> ToggleStep(Guid id, Guid stepId)
        {
            var step = await _context.TaskSteps.FirstOrDefaultAsync(s => s.Id == stepId && s.TaskItemId == id);
            if (step == null) return NotFound(new { message = "Work step not found." });

            step.IsDone = !step.IsDone;
   
            if (step.IsDone)
            {
                var task = await _context.Tasks.FindAsync(id);
                var assignee = await _context.Users.FindAsync(task.AssigneeId);
                var admins = await _context.Users.Where(u => u.Role == "admin").ToListAsync();
                foreach (var admin in admins)
                {
                    AddNotification(admin.Id, "Task Progress Update", $"{assignee.FirstName} completed a step on: {task.Title}", "task_updated");
                }
            }
            await _context.SaveChangesAsync();
            return Ok(step);
        }

        // ==========================================
        // POST: api/tasks/{id}/challenges (Add Challenge)
        // ==========================================
        [HttpPost("{id}/challenges")]
        public async Task<IActionResult> AddChallenge(Guid id, [FromBody] ChallengeDto dto)
        {
            var challenge = new TaskChallenge
            {
                TaskItemId = id,
                Problem = dto.Problem,
                Impact = dto.Impact,
                Status = "Open",
                CreatedAt = DateTime.UtcNow
            };
            _context.TaskChallenges.Add(challenge);
            await _context.SaveChangesAsync();
            return Ok(challenge);
        }

        // ==========================================
        // POST: api/tasks/{id}/submit (Submit Task)
        // ==========================================
        [HttpPost("{id}/submit")]
        public async Task<IActionResult> SubmitTask(Guid id, [FromBody] SubmissionDto dto)
        {
            var task = await _context.Tasks
                .Include(t => t.WorkSteps)
                .FirstOrDefaultAsync(t => t.Id == id);

            if (task == null)
                return NotFound(new { message = "Task not found." });

            // VALIDATION 1: Check if all steps are done
            bool allStepsDone = task.WorkSteps.All(s => s.IsDone);
            if (!allStepsDone)
                return BadRequest(new { message = "You must complete all work steps before submitting." });

            // VALIDATION 2: Check if there is at least one link or file
            bool hasLinks = !string.IsNullOrWhiteSpace(dto.Links) && dto.Links != "[]";
            bool hasFiles = !string.IsNullOrWhiteSpace(dto.Files) && dto.Files != "[]";
            if (!hasLinks && !hasFiles)
                return BadRequest(new { message = "You must provide at least one link or file for submission." });

            // Update or Create Submission
            var existingSubmission = await _context.TaskSubmissions.FirstOrDefaultAsync(s => s.TaskItemId == id);
            if (existingSubmission != null)
            {
                existingSubmission.Links = dto.Links;
                existingSubmission.Files = dto.Files;
                existingSubmission.SubmittedAt = DateTime.UtcNow;
            }
            else
            {
                _context.TaskSubmissions.Add(new TaskSubmission
                {
                    TaskItemId = id,
                    Links = dto.Links,
                    Files = dto.Files,
                    SubmittedAt = DateTime.UtcNow
                });
            }

            task.Status = "Completed";
        
            var assignee = await _context.Users.FindAsync(task.AssigneeId);
            var admins = await _context.Users.Where(u => u.Role == "admin").ToListAsync();
            foreach (var admin in admins)
            {
                AddNotification(admin.Id, "Task Submitted", $"{assignee.FirstName} {assignee.LastName} submitted: {task.Title}", "task_completed");
            }
            await _context.SaveChangesAsync();

            return Ok(new { message = "Task submitted successfully." });
        }

        // ==========================================
        // PUT: api/tasks/{id}/reopen (Unsubmit/Edit)
        // ==========================================
        // ==========================================
        // PUT: api/tasks/{id}/reopen (Unsubmit/Edit)
        // ==========================================
        [HttpPut("{id}/reopen")]
        public async Task<IActionResult> ReopenTask(Guid id)
        {
            var task = await _context.Tasks.FindAsync(id);
            if (task == null) return NotFound(new { message = "Task not found." });

            // Keep the submission in the DB, but change the status so they can edit it
            task.Status = "In Progress";

            await _context.SaveChangesAsync();
            return Ok(new { message = "Task reopened for editing. Previous work preserved." });
        }

        private void AddNotification(Guid userId, string title, string message, string type)
        {
            _context.Notifications.Add(new Notification
            {
                UserId = userId,
                Title = title,
                Message = message,
                Type = type
            });
        }

        // ==========================================
        // GET: api/tasks/tracking
        // ==========================================
        [HttpGet("tracking")]
        [Authorize(Roles = "admin")]
        public async Task<IActionResult> GetTrackingData()
        {
            var tasks = await _context.Tasks
                .Include(t => t.Assignee)
                .Include(t => t.Submission)
                .OrderByDescending(t => t.CreatedAt)
                .ToListAsync();

            var result = tasks.Select(t => {
                // Calculate dynamic deadline state based on current date
                string deadlineState = "upcoming";

                if (t.Submission != null)
                {
                    // Task is submitted. Check if it was late.
                    if (t.DueDate.HasValue && t.Submission.SubmittedAt > t.DueDate.Value)
                        deadlineState = "late";
                    else
                        deadlineState = "on-time";
                }
                else
                {
                    // Task is not submitted. Check if it's overdue.
                    if (t.DueDate.HasValue && DateTime.UtcNow > t.DueDate.Value)
                        deadlineState = "overdue";
                    else
                        deadlineState = "upcoming";
                }

                return new
                {
                    t.Id,
                    t.Title,
                    t.Description,
                    t.Status,
                    t.Priority,
                    t.DueDate,
                    t.CreatedAt,
                    AssigneeName = $"{t.Assignee.FirstName} {t.Assignee.LastName}",
                    DeadlineState = deadlineState, // "on-time", "late", "upcoming", "overdue"
                    SubmittedAt = t.Submission?.SubmittedAt,
                    IsSubmitted = t.Submission != null
                };
            });

            return Ok(result);
        }

        // ==========================================
        // GET: api/tasks/my-tracking (User Tracking)
        // ==========================================
        [HttpGet("my-tracking")]
        public async Task<IActionResult> GetMyTrackingData()
        {
            try
            {
                var userId = GetUserId();

                var tasks = await _context.Tasks
                    .Include(t => t.Assignee)
                    .Include(t => t.Submission)
                    .Where(t => t.AssigneeId == userId)
                    .OrderByDescending(t => t.CreatedAt)
                    .ToListAsync();

                var result = tasks.Select(t => {
                    string deadlineState = "upcoming";

                    if (t.Submission != null)
                    {
                        // Task is submitted. Check if it was late.
                        if (t.DueDate.HasValue && t.Submission.SubmittedAt > t.DueDate.Value)
                            deadlineState = "late";
                        else
                            deadlineState = "on-time";
                    }
                    else
                    {
                        // Task is not submitted. Check if it's overdue.
                        if (t.DueDate.HasValue && DateTime.UtcNow > t.DueDate.Value)
                            deadlineState = "overdue";
                        else
                            deadlineState = "upcoming";
                    }

                    return new
                    {
                        t.Id,
                        t.Title,
                        t.Description,
                        t.Status,
                        t.Priority,
                        t.DueDate,
                        t.CreatedAt,
                        AssigneeName = $"{t.Assignee.FirstName} {t.Assignee.LastName}",
                        DeadlineState = deadlineState, // "on-time", "late", "upcoming", "overdue"
                        SubmittedAt = t.Submission?.SubmittedAt,
                        IsSubmitted = t.Submission != null
                    };
                });

                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error fetching tracking data", error = ex.Message });
            }
        }
    }

    // DTOs
    public class CreateTaskDto
    {
        public string Title { get; set; }
        public string Description { get; set; }
        public string Priority { get; set; }
        public DateTime? DueDate { get; set; }
        public Guid AssigneeId { get; set; }
        public List<string> WorkSteps { get; set; }
    }

    public class AddStepDto { public string Title { get; set; } }
    public class ChallengeDto { public string Problem { get; set; } public string Impact { get; set; } }
    public class SubmissionDto { public string Links { get; set; } public string Files { get; set; } }
}