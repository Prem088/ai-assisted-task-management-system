using Microsoft.EntityFrameworkCore;
using Pomelo.EntityFrameworkCore.MySql.Infrastructure;
using TaskManagementAPI.Data;

var builder = WebApplication.CreateBuilder(args);

// CORS policy name
const string CorsPolicy = "AllowFrontend";

builder.Services.AddControllers();

var connectionString = builder.Configuration.GetConnectionString("DefaultConnection")
    ?? throw new InvalidOperationException("Connection string 'DefaultConnection' not found.");

// Use an explicit MySQL server version so that design-time EF Core tools
// (dotnet-ef) don't need to connect to the database just to detect it.
// Adjust the version below to match your actual MySQL server if needed.
var serverVersion = new MySqlServerVersion(new Version(8, 0, 34));

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseMySql(connectionString, serverVersion));

// Allow the frontend (Vite dev server) to call this API from the browser
builder.Services.AddCors(options =>
{
    if (builder.Environment.IsDevelopment())
    {
        // In development, allow all localhost origins for easier debugging
        options.AddPolicy(CorsPolicy, policy =>
        {
            policy
                .SetIsOriginAllowed(origin =>
                {
                    // Allow any localhost origin in development
                    return origin.StartsWith("http://localhost:", StringComparison.OrdinalIgnoreCase) ||
                           origin.StartsWith("https://localhost:", StringComparison.OrdinalIgnoreCase) ||
                           origin.StartsWith("http://127.0.0.1:", StringComparison.OrdinalIgnoreCase) ||
                           origin.StartsWith("https://127.0.0.1:", StringComparison.OrdinalIgnoreCase);
                })
                .AllowAnyHeader()
                .AllowAnyMethod()
                .AllowCredentials();
        });
    }
    else
    {
        // In production, specify exact origins
        options.AddPolicy(CorsPolicy, policy =>
        {
            policy
                .WithOrigins(
                    "http://localhost:5173", 
                    "https://localhost:5173",
                    "http://localhost:8080",
                    "https://localhost:8080"
                )
                .AllowAnyHeader()
                .AllowAnyMethod()
                .AllowCredentials();
        });
    }
});

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

// CORS must be before UseHttpsRedirection and UseAuthorization
app.UseCors(CorsPolicy);

// Only use HTTPS redirection if we're not in development or if HTTPS is available
// This prevents issues when backend is running on HTTP only
if (!app.Environment.IsDevelopment())
{
    app.UseHttpsRedirection();
}

app.UseAuthorization();

app.MapControllers();

app.Run();
