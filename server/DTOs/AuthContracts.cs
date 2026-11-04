
namespace OnlineCourses.Api.DTOs;

// Данные для регистрации
public sealed record RegisterRequest(
    string Email,
    string DisplayName,
    string Password
);

// Данные для входа
public sealed record LoginRequest(
    string Email,
    string Password
);

// Ответ после регистрации или входа
public sealed record AuthResponse(
    int UserId,
    string Email,
    string DisplayName,
    string AccessToken,
    DateTime ExpiresAtUtc
);

// Информация о текущем пользователе
public sealed record CurrentUserResponse(
    int Id,
    string Email,
    string DisplayName
);
