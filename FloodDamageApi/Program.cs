using FloodDamageApi.Data;
using FloodDamageApi.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using System.Text;

var builder = WebApplication.CreateBuilder(args);

// Add JWT configuration
var jwtSecret = builder.Configuration["Jwt:Secret"] ?? "your-secret-key-here-change-in-production-at-least-32-characters";
var jwtIssuer = builder.Configuration["Jwt:Issuer"] ?? "FloodDamageApi";
var jwtAudience = builder.Configuration["Jwt:Audience"] ?? "FloodDamageClient";

var key = Encoding.UTF8.GetBytes(jwtSecret);

// Add Authentication
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(key),
            ValidateIssuer = true,
            ValidIssuer = jwtIssuer,
            ValidateAudience = true,
            ValidAudience = jwtAudience,
            ValidateLifetime = true,
            ClockSkew = TimeSpan.Zero
        };
    });

// Add Authorization
builder.Services.AddAuthorization();

// Add services
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// Register repository and auth service
builder.Services.AddScoped<IAssessmentRepository, AssessmentRepository>();
builder.Services.AddScoped<IJwtAuthService, JwtAuthService>();

// Add CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", builder =>
    {
        builder
            .AllowAnyOrigin()
            .AllowAnyMethod()
            .AllowAnyHeader();
    });
});

var app = builder.Build();

// Middleware pipeline
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI(c =>
    {
        c.SwaggerEndpoint("/swagger/v1/swagger.json", "Flood Damage Assessment API V1");
    });
    // Disable HTTPS redirect in development
    // app.UseHttpsRedirection();
}
else
{
    // Only use HTTPS redirect in production
    app.UseHttpsRedirection();
}

app.UseCors("AllowAll");
app.UseAuthentication();  // Add authentication middleware
app.UseAuthorization();
app.MapControllers();
app.UseStaticFiles();

app.Run();