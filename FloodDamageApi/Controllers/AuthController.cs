using Microsoft.AspNetCore.Mvc;
using FloodDamageApi.Models;
using FloodDamageApi.Services;

namespace FloodDamageApi.Controllers;

/// <summary>
/// Authentication endpoints for user login
/// </summary>
[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly IJwtAuthService _authService;
    private readonly ILogger<AuthController> _logger;

    public AuthController(IJwtAuthService authService, ILogger<AuthController> logger)
    {
        _authService = authService;
        _logger = logger;
    }

    /// <summary>
    /// Login endpoint - returns JWT token
    /// Demo credentials: 
    /// - username: inspector1, password: password123 (Inspector role)
    /// - username: supervisor, password: password123 (Supervisor role)
    /// - username: admin, password: password123 (Admin role)
    /// </summary>
    [HttpPost("login")]
    public IActionResult Login([FromBody] LoginRequest request)
    {
        try
        {
            if (string.IsNullOrWhiteSpace(request?.Username) || string.IsNullOrWhiteSpace(request?.Password))
            {
                _logger.LogWarning("Login attempt with missing credentials");
                return BadRequest(new LoginResponse
                {
                    Success = false,
                    Message = "Username and password are required"
                });
            }

            var response = _authService.Login(request.Username, request.Password);

            if (!response.Success)
            {
                return Unauthorized(response);
            }

            return Ok(response);
        }
        catch (Exception ex)
        {
            _logger.LogError($"Login endpoint error: {ex.Message}");
            return StatusCode(500, new LoginResponse
            {
                Success = false,
                Message = "An error occurred during login"
            });
        }
    }

    /// <summary>
    /// Get authenticated user info (requires token)
    /// </summary>
    [HttpGet("me")]
    public IActionResult GetCurrentUser()
    {
        try
        {
            var username = User.FindFirst("http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier")?.Value
                           ?? User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
            var role = User.FindFirst(System.Security.Claims.ClaimTypes.Role)?.Value;

            if (string.IsNullOrEmpty(username))
            {
                return Unauthorized();
            }

            return Ok(new
            {
                username,
                role,
                authenticated = true
            });
        }
        catch (Exception ex)
        {
            _logger.LogError($"Get user info error: {ex.Message}");
            return StatusCode(500, new { message = "An error occurred" });
        }
    }
}
