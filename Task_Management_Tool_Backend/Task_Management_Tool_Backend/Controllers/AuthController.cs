using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Task_Management_Tool_Backend.Data;
using Task_Management_Tool_Backend.Models;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.IdentityModel.Tokens;
using Serilog;

namespace Task_Management_Tool_Backend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly IConfiguration _configuration;

        public AuthController(ApplicationDbContext context, IConfiguration configuration)
        {
            _context = context;
            _configuration = configuration;
        }

        // ---------- DTOs ----------
        public class RegisterDto
        {
            public string FirstName { get; set; }
            public string LastName { get; set; }
            public string Email { get; set; }
            public string Password { get; set; }
            public string ConfirmPassword { get; set; }
            public DateTime DateOfBirth { get; set; }
        }

        public class LoginDto
        {
            public string Email { get; set; }
            public string Password { get; set; }
        }

        // ---------- Health Check ----------
        [HttpGet("ping")]
        public IActionResult Ping() => Ok("AuthController is alive!");

        // ---------- REGISTER ----------
        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] RegisterDto model)
        {
            if (model == null)
                return BadRequest(new { message = "Invalid request body." });

            // Basic validation
            if (string.IsNullOrWhiteSpace(model.FirstName) || string.IsNullOrWhiteSpace(model.LastName))
                return BadRequest(new { message = "First name and last name are required." });

            if (string.IsNullOrWhiteSpace(model.Email) || !model.Email.Contains("@"))
                return BadRequest(new { message = "A valid email is required." });

            if (string.IsNullOrWhiteSpace(model.Password) || model.Password.Length < 6)
                return BadRequest(new { message = "Password must be at least 6 characters." });

            if (model.Password != model.ConfirmPassword)
                return BadRequest(new { message = "Passwords do not match." });

            if (model.DateOfBirth == default || model.DateOfBirth > DateTime.UtcNow.AddYears(-13))
                return BadRequest(new { message = "You must be at least 13 years old." });

            // Duplicate check
            var exists = await _context.Users.AnyAsync(u => u.Email.ToLower() == model.Email.ToLower());
            if (exists)
                return Conflict(new { message = "An account with this email already exists." });

            var user = new User
            {
                FirstName = model.FirstName.Trim(),
                LastName = model.LastName.Trim(),
                Email = model.Email.Trim().ToLower(),
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(model.Password),
                DateOfBirth = model.DateOfBirth,
                Role = "user",
                CreatedAt = DateTime.UtcNow
            };

            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            Log.Information("New user registered: {Email}", user.Email);

            return Ok(new
            {
                message = "Registration successful. Please log in.",
                user = new { email = user.Email, name = user.Name, role = user.Role }
            });
        }

        // ---------- LOGIN ----------
        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginDto model)
        {
            Log.Information("Login attempt for email: {Email}", model.Email);

            var user = await _context.Users
                .FirstOrDefaultAsync(u => u.Email.ToLower() == model.Email.ToLower());

            if (user == null)
            {
                Log.Warning("Login failed - email not found: {Email}", model.Email);
                return Unauthorized(new { message = "Invalid email or password." });
            }

            // Support both plain-text (legacy seeds) and BCrypt hashes
            bool passwordValid;
            if (user.PasswordHash.StartsWith("$2"))
                passwordValid = BCrypt.Net.BCrypt.Verify(model.Password, user.PasswordHash);
            else
                passwordValid = user.PasswordHash == model.Password;

            if (!passwordValid)
            {
                Log.Warning("Login failed - bad password for: {Email}", model.Email);
                return Unauthorized(new { message = "Invalid email or password." });
            }

            user.LastLoginAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            var token = GenerateJwtToken(user);
            Log.Information("User {Email} logged in as {Role}", user.Email, user.Role);

            return Ok(new
            {
                token,
                user = new
                {
                    email = user.Email,
                    name = user.Name,
                    firstName = user.FirstName,
                    lastName = user.LastName,
                    role = user.Role.ToLower()
                }
            });
        }

        // ---------- JWT ----------
        private string GenerateJwtToken(User user)
        {
            var claims = new[]
            {
        // 👇 THIS IS THE CRUCIAL FIX 👇
        // We add the ID to 'nameid', 'sub', and ClaimTypes.NameIdentifier
        new Claim(JwtRegisteredClaimNames.Sub, user.Id.ToString()),
        new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
        new Claim("nameid", user.Id.ToString()),

        new Claim(JwtRegisteredClaimNames.Email, user.Email),
        new Claim(ClaimTypes.Email, user.Email),
        new Claim(ClaimTypes.Role, user.Role),
        
        // Include the name so we don't have to look it up later
        new Claim("firstName", user.FirstName),
        new Claim("lastName", user.LastName)
    };

            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_configuration["Jwt:Key"]));
            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var token = new JwtSecurityToken(
                issuer: _configuration["Jwt:Issuer"],
                audience: _configuration["Jwt:Audience"],
                claims: claims,
                expires: DateTime.UtcNow.AddHours(3),
                signingCredentials: creds);

            return new JwtSecurityTokenHandler().WriteToken(token);
        }

    }
}