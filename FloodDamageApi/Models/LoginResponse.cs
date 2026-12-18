namespace FloodDamageApi.Models;

/// <summary>
/// Login response model with JWT token
/// </summary>
public class LoginResponse
{
    public bool Success { get; set; }
    public string? Message { get; set; }
    public string? Token { get; set; }
    public string? Username { get; set; }
    public string? Role { get; set; }
}
