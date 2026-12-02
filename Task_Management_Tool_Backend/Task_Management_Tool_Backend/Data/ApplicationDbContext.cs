using Microsoft.EntityFrameworkCore;
using Task_Management_Tool_Backend.Models;

namespace Task_Management_Tool_Backend.Data
{
    public class ApplicationDbContext : DbContext
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
            : base(options)
        {
        }

        // Only the Users table for now
        public DbSet<User> Users { get; set; }
        public DbSet<TaskItem> Tasks { get; set; }
        public DbSet<TaskStep> TaskSteps { get; set; }
        public DbSet<TaskChallenge> TaskChallenges { get; set; }
        public DbSet<Message> Messages { get; set; }
        public DbSet<Notification> Notifications { get; set; }
        public DbSet<TaskSubmission> TaskSubmissions { get; set; }
    }
}