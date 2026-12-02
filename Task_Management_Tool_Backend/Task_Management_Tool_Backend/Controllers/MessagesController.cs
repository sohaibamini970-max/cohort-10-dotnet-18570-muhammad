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
    public class MessagesController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public MessagesController(ApplicationDbContext context)
        {
            _context = context;
        }

        private Guid GetUserId()
        {
            var claim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? User.FindFirst("sub")?.Value;
            return Guid.Parse(claim);
        }

        // GET: api/messages/conversation/{contactId}
        [HttpGet("conversation/{contactId}")]
        public async Task<IActionResult> GetConversation(Guid contactId)
        {
            var myId = GetUserId();
            var messages = await _context.Messages
                .Where(m => (m.SenderId == myId && m.ReceiverId == contactId) ||
                            (m.SenderId == contactId && m.ReceiverId == myId))
                .OrderBy(m => m.CreatedAt)
                .Select(m => new
                {
                    m.Id,
                    m.Text,
                    m.CreatedAt,
                    m.IsRead,
                    IsMe = m.SenderId == myId
                })
                .ToListAsync();

            // Mark received messages as read
            var unread = await _context.Messages.Where(m => m.SenderId == contactId && m.ReceiverId == myId && !m.IsRead).ToListAsync();
            unread.ForEach(m => m.IsRead = true);
            await _context.SaveChangesAsync();

            return Ok(messages);
        }

        // POST: api/messages/send
        [HttpPost("send")]
        public async Task<IActionResult> SendMessage([FromBody] SendMessageDto dto)
        {
            var myId = GetUserId();

            var message = new Message
            {
                SenderId = myId,
                ReceiverId = dto.ReceiverId,
                Text = dto.Text
            };
            _context.Messages.Add(message);

            // Create a notification for the receiver
            var sender = await _context.Users.FindAsync(myId);
            var notification = new Notification
            {
                UserId = dto.ReceiverId,
                Title = "New Message",
                Message = $"{sender.FirstName} {sender.LastName} sent you a message.",
                Type = "message"
            };
            _context.Notifications.Add(notification);

            await _context.SaveChangesAsync();
            return Ok(message);
        }
    }

    public class SendMessageDto
    {
        public Guid ReceiverId { get; set; }
        public string Text { get; set; }
    }
}