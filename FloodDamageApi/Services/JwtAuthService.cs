using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.IdentityModel.Tokens;
using FloodDamageApi.Models;

namespace FloodDamageApi.Services;

/// <summary>
/// JWT Authentication Service for token generation and validation
/// </summary>
public interface IJwtAuthService
{
    LoginResponse Login(string username, string password);
    string GenerateToken(string username, string role = "Inspector");
}

public class JwtAuthService : IJwtAuthService
{
    private readonly IConfiguration _configuration;
    private readonly ILogger<JwtAuthService> _logger;

    // Sample users for demo (in production, use a database)
    private static readonly Dictionary<string, (string PasswordHash, string Role)> ValidUsers = new()
    {
        { "inspector1", ("password123", "Inspector") },
        { "inspector2", ("password123", "Inspector") },
        { "supervisor", ("password123", "Supervisor") },
        { "admin", ("password123", "Admin") }
    };

    public JwtAuthService(IConfiguration configuration, ILogger<JwtAuthService> logger)
    {
        _configuration = configuration;
        _logger = logger;
    }

    /// <summary>
    /// Authenticate user and return JWT token
    /// </summary>
    public LoginResponse Login(string username, string password)
    {
        try
        {
            // Validate credentials (simple comparison for demo)
            if (!ValidUsers.TryGetValue(username, out var user))
            {
                _logger.LogWarning($"Login failed: Invalid username '{username}'");
                return new LoginResponse
                {
                    Success = false,
                    Message = "Invalid username or password"
                };
            }

            // Check password (in production, use bcrypt or similar)
            if (user.PasswordHash != password)
            {
                _logger.LogWarning($"Login failed: Invalid password for user '{username}'");
                return new LoginResponse
                {
                    Success = false,
                    Message = "Invalid username or password"
                };
            }

            // Generate token
            var token = GenerateToken(username, user.Role);

            _logger.LogInformation($"User '{username}' logged in successfully");

            return new LoginResponse
            {
                Success = true,
                Message = "Login successful",
                Token = token,
                Username = username,
                Role = user.Role
            };
        }
        catch (Exception ex)
        {
            _logger.LogError($"Login error: {ex.Message}");
            return new LoginResponse
            {
                Success = false,
                Message = "An error occurred during login"
            };
        }
    }

    /// <summary>
    /// Generate JWT token for authenticated user
    /// </summary>
    public string GenerateToken(string username, string role = "Inspector")
    {
        try
        {
            var jwtSecret = _configuration["Jwt:Secret"] ?? throw new InvalidOperationException("JWT Secret not configured");
            var jwtIssuer = _configuration["Jwt:Issuer"] ?? "FloodDamageApi";
            var jwtAudience = _configuration["Jwt:Audience"] ?? "FloodDamageClient";
            var jwtExpiryInMinutes = int.TryParse(_configuration["Jwt:ExpiryMinutes"], out var expiry) ? expiry : 1440; // 24 hours default

            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSecret));
            var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var claims = new[]
            {
                new Claim(ClaimTypes.NameIdentifier, username),
                new Claim(ClaimTypes.Name, username),
                new Claim(ClaimTypes.Role, role),
                new Claim("iat", DateTimeOffset.UtcNow.ToUnixTimeSeconds().ToString(), ClaimValueTypes.Integer64)
            };

            var token = new JwtSecurityToken(
                issuer: jwtIssuer,
                audience: jwtAudience,
                claims: claims,
                expires: DateTime.UtcNow.AddMinutes(jwtExpiryInMinutes),
                signingCredentials: credentials
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }
        catch (Exception ex)
        {
            _logger.LogError($"Token generation error: {ex.Message}");
            throw;
        }
    }
}
