using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Task_Management_Tool_Backend.Models
{
    [Table("Tasks")]
    public class TaskItem
    {
        [Key]
        public Guid Id { get; set; } = Guid.NewGuid();

        [Required]
        public string Title { get; set; }

        public string Description { get; set; }

        [Required]
        public string Priority { get; set; } // Low, Medium, High

        [Required]
        public string Status { get; set; } = "Pending"; // Pending, In Progress, Completed

        public DateTime? DueDate { get; set; }

        // Foreign Key to the assigned user
        public Guid AssigneeId { get; set; }
        [ForeignKey("AssigneeId")]
        public User Assignee { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        // Navigation Properties (Cascade delete so if a task is deleted, its children go too)
        public List<TaskStep> WorkSteps { get; set; } = new();
        public List<TaskChallenge> Challenges { get; set; } = new();
        public TaskSubmission Submission { get; set; }
    }

    [Table("TaskSteps")]
    public class TaskStep
    {
        [Key]
        public Guid Id { get; set; } = Guid.NewGuid();
        public Guid TaskItemId { get; set; }
        public string Title { get; set; }
        public bool IsDone { get; set; } = false;
    }

    [Table("TaskChallenges")]
    public class TaskChallenge
    {
        [Key]
        public Guid Id { get; set; } = Guid.NewGuid();
        public Guid TaskItemId { get; set; }
        public string Problem { get; set; }
        public string Impact { get; set; } // Low, Medium, High
        public string Status { get; set; } = "Open"; // Open, Resolved
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }

    [Table("TaskSubmissions")]
    public class TaskSubmission
    {
        [Key]
        public Guid Id { get; set; } = Guid.NewGuid();
        public Guid TaskItemId { get; set; }
        public string Links { get; set; } // JSON string of URLs
        public string Files { get; set; } // JSON string of file names/data
        public DateTime SubmittedAt { get; set; } = DateTime.UtcNow;
    }
}