
using System.Security.Claims;
using FluentValidation;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using OnlineCourses.Api.Auth;
using OnlineCourses.Api.Data;
using OnlineCourses.Api.DTOs;
using OnlineCourses.Api.Models;

namespace OnlineCourses.Api.Endpoints;

public static class AuthEndpoints
{
    public static void MapAuthEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/auth")
            .WithTags("Authentication");

        group.MapPost("/register", RegisterAsync)
            .WithName("Register")
            .WithSummary("Регистрация пользователя");

        group.MapPost("/login", LoginAsync)
            .WithName("Login")
            .WithSummary("Вход пользователя");

        group.MapGet("/me", GetCurrentUserAsync)
            .RequireAuthorization()
            .WithName("GetCurrentUser")
            .WithSummary("Получить текущего пользователя");
    }

    private static async Task<IResult> RegisterAsync(
        RegisterRequest request,
        AppDbContext db,
        IValidator<RegisterRequest> validator,
        IPasswordHasher<AppUser> passwordHasher,
        TokenService tokenService,
        CancellationToken cancellationToken)
    {
        var validation = await validator.ValidateAsync(
            request, cancellationToken);

        if (!validation.IsValid)
            return Results.ValidationProblem(ToErrors(validation));

        var email = request.Email.Trim().ToLowerInvariant();

        var emailExists = await db.Users
            .AnyAsync(u => u.Email == email, cancellationToken);

        if (emailExists)
        {
            return Results.ValidationProblem(
                new Dictionary<string, string[]>
                {
                    ["Email"] = ["Пользователь с таким Email уже зарегистрирован."]
                });
        }

        var user = new AppUser
        {
            Email = email,
            DisplayName = request.DisplayName.Trim()
        };

        // Сохраняем только хеш пароля
        user.PasswordHash = passwordHasher.HashPassword(
            user, request.Password);

        db.Users.Add(user);
        await db.SaveChangesAsync(cancellationToken);

        var token = tokenService.CreateToken(user);

        return Results.Ok(new AuthResponse(
            user.Id,
            user.Email,
            user.DisplayName,
            token.Token,
            token.ExpiresAtUtc
        ));
    }

    private static async Task<IResult> LoginAsync(
        LoginRequest request,
        AppDbContext db,
        IValidator<LoginRequest> validator,
        IPasswordHasher<AppUser> passwordHasher,
        TokenService tokenService,
        CancellationToken cancellationToken)
    {
        var validation = await validator.ValidateAsync(
            request, cancellationToken);

        if (!validation.IsValid)
            return Results.ValidationProblem(ToErrors(validation));

        var email = request.Email.Trim().ToLowerInvariant();

        var user = await db.Users.FirstOrDefaultAsync(
            u => u.Email == email, cancellationToken);

        if (user is null)
            return Results.Unauthorized();

        // Проверяем введённый пароль по сохранённому хешу
        var verification = passwordHasher.VerifyHashedPassword(
            user,
            user.PasswordHash,
            request.Password
        );

        if (verification == PasswordVerificationResult.Failed)
            return Results.Unauthorized();

        // Обновляем хеш, если алгоритм хеширования устарел
        if (verification == PasswordVerificationResult.SuccessRehashNeeded)
        {
            user.PasswordHash = passwordHasher.HashPassword(
                user, request.Password);

            await db.SaveChangesAsync(cancellationToken);
        }

        var token = tokenService.CreateToken(user);

        return Results.Ok(new AuthResponse(
            user.Id,
            user.Email,
            user.DisplayName,
            token.Token,
            token.ExpiresAtUtc
        ));
    }

    private static async Task<IResult> GetCurrentUserAsync(
        ClaimsPrincipal principal,
        AppDbContext db,
        CancellationToken cancellationToken)
    {
        var idValue =
            principal.FindFirst(ClaimTypes.NameIdentifier)?.Value
            ?? principal.FindFirst("sub")?.Value;

        if (!int.TryParse(idValue, out var userId))
            return Results.Unauthorized();

        var user = await db.Users
            .AsNoTracking()
            .FirstOrDefaultAsync(u => u.Id == userId, cancellationToken);

        if (user is null)
            return Results.NotFound();

        return Results.Ok(new CurrentUserResponse(
            user.Id,
            user.Email,
            user.DisplayName
        ));
    }

    private static Dictionary<string, string[]> ToErrors(
        FluentValidation.Results.ValidationResult validation)
    {
        return validation.Errors
            .GroupBy(error => error.PropertyName)
            .ToDictionary(
                group => group.Key,
                group => group.Select(error => error.ErrorMessage).ToArray()
            );
    }
}
