
namespace OnlineCourses.Api.DTOs;

// Данные для создания курса
public sealed record CreateCourseRequest(
    string Name,
    int Lessons,
    decimal Hours,
    decimal Price,
    string Level,
    int DirectionId
);

// Данные для изменения курса
public sealed record UpdateCourseRequest(
    string Name,
    int Lessons,
    decimal Hours,
    decimal Price,
    string Level,
    int DirectionId
);

// Информация о курсе для клиента
public sealed record CourseResponse(
    int Id,
    string Name,
    int Lessons,
    decimal Hours,
    decimal Price,
    string Level,
    int DirectionId,
    string DirectionName,
    int? AuthorId,
    string? CoverFileName
);

// Ответ со списком курсов и пагинацией
public sealed record CourseListResponse(
    IReadOnlyList<CourseResponse> Items,
    int Page,
    int PageSize,
    int Total
);

// Информация о направлении
public sealed record DirectionResponse(
    int Id,
    string Name
);
