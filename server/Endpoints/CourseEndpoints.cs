
using System.Security.Claims;
using FluentValidation;
using Microsoft.EntityFrameworkCore;
using OnlineCourses.Api.Data;
using OnlineCourses.Api.DTOs;
using OnlineCourses.Api.Models;

namespace OnlineCourses.Api.Endpoints;

public static class CourseEndpoints
{
    public static void MapCourseEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/courses")
            .WithTags("Courses");

        group.MapGet("", GetAllAsync)
            .WithName("GetCourses")
            .WithSummary("Получить список курсов");

        group.MapGet("/{id:int}", GetByIdAsync)
            .WithName("GetCourseById")
            .WithSummary("Получить курс по ID");

        group.MapPost("", CreateAsync)
            .RequireAuthorization()
            .WithName("CreateCourse")
            .WithSummary("Создать новый курс");

        group.MapPut("/{id:int}", UpdateAsync)
            .RequireAuthorization()
            .WithName("UpdateCourse")
            .WithSummary("Изменить курс");

        group.MapDelete("/{id:int}", DeleteAsync)
            .RequireAuthorization()
            .WithName("DeleteCourse")
            .WithSummary("Удалить курс");
    }

    // Получить список курсов с поиском, фильтрами и пагинацией
    private static async Task<IResult> GetAllAsync(
        AppDbContext db,
        int page = 1,
        int pageSize = 10,
        int? directionId = null,
        string? level = null,
        bool freeOnly = false,
        string sortBy = "price",
        string sortOrder = "asc",
        string? search = null,
        CancellationToken cancellationToken = default)
    {
        if (page < 1 || pageSize < 1 || pageSize > 100)
        {
            return Results.Problem(
                statusCode: 400,
                title: "Некорректные параметры пагинации",
                detail: "Page должен быть больше 0, PageSize — от 1 до 100."
            );
        }

        if (!string.Equals(sortBy, "price", StringComparison.OrdinalIgnoreCase)
            && !string.Equals(sortBy, "hours", StringComparison.OrdinalIgnoreCase))
        {
            return Results.Problem(
                statusCode: 400,
                title: "Некорректная сортировка",
                detail: "Разрешена сортировка только по price или hours."
            );
        }

        if (!string.Equals(sortOrder, "asc", StringComparison.OrdinalIgnoreCase)
            && !string.Equals(sortOrder, "desc", StringComparison.OrdinalIgnoreCase))
        {
            return Results.Problem(
                statusCode: 400,
                title: "Некорректное направление сортировки",
                detail: "Разрешены значения asc или desc."
            );
        }

        IQueryable<Course> query = db.Courses
            .AsNoTracking()
            .Include(c => c.Direction);

        // Поиск по названию курса и направлению
        if (!string.IsNullOrWhiteSpace(search))
        {
            string searchTerm = search.Trim();
            string pattern = $"%{searchTerm}%";

            query = query.Where(c =>
                EF.Functions.Like(c.Name, pattern) ||
                EF.Functions.Like(c.Direction.Name, pattern)
            );
        }

        // Фильтр по направлению
        if (directionId.HasValue)
        {
            query = query.Where(c =>
                c.DirectionId == directionId.Value
            );
        }

        // Фильтр по уровню
        if (!string.IsNullOrWhiteSpace(level))
        {
            query = query.Where(c => c.Level == level);
        }

        // Только бесплатные курсы
        if (freeOnly)
        {
            query = query.Where(c => c.Price == 0);
        }

        // Сортировка
        bool descending =
            string.Equals(
                sortOrder,
                "desc",
                StringComparison.OrdinalIgnoreCase
            );

        if (string.Equals(
            sortBy,
            "hours",
            StringComparison.OrdinalIgnoreCase))
        {
            query = descending
                ? query.OrderByDescending(c => c.Hours)
                : query.OrderBy(c => c.Hours);
        }
        else
        {
            query = descending
                ? query.OrderByDescending(c => c.Price)
                : query.OrderBy(c => c.Price);
        }

        // Считаем количество после всех фильтров
        int total = await query.CountAsync(cancellationToken);

        // Получаем только нужную страницу
        var courses = await query
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync(cancellationToken);

        var response = courses
            .Select(ToResponse)
            .ToList();

        return Results.Ok(
            new CourseListResponse(
                response,
                page,
                pageSize,
                total
            )
        );
    }

    // Получить один курс
    private static async Task<IResult> GetByIdAsync(
        int id,
        AppDbContext db,
        CancellationToken cancellationToken)
    {
        var course = await db.Courses
            .AsNoTracking()
            .Include(c => c.Direction)
            .FirstOrDefaultAsync(
                c => c.Id == id,
                cancellationToken
            );

        if (course is null)
        {
            return Results.NotFound();
        }

        return Results.Ok(ToResponse(course));
    }

    // Создать курс
    private static async Task<IResult> CreateAsync(
        CreateCourseRequest request,
        AppDbContext db,
        IValidator<CreateCourseRequest> validator,
        ClaimsPrincipal user,
        CancellationToken cancellationToken)
    {
        if (!TryGetUserId(user, out int userId))
        {
            return Results.Unauthorized();
        }

        var validation = await validator.ValidateAsync(
            request,
            cancellationToken
        );

        if (!validation.IsValid)
        {
            return Results.ValidationProblem(ToErrors(validation));
        }

        var direction = await db.Directions.FirstOrDefaultAsync(
            d => d.Id == request.DirectionId,
            cancellationToken
        );

        if (direction is null)
        {
            return Results.Problem(
                statusCode: 400,
                title: "Некорректное направление",
                detail: "Выбранное направление не существует."
            );
        }

        var course = new Course
        {
            Name = request.Name.Trim(),
            Lessons = request.Lessons,
            Hours = request.Hours,
            Price = request.Price,
            Level = request.Level,
            DirectionId = request.DirectionId,
            Direction = direction,
            AuthorId = userId
        };

        db.Courses.Add(course);
        await db.SaveChangesAsync(cancellationToken);

        return Results.Created(
            $"/api/courses/{course.Id}",
            ToResponse(course)
        );
    }

    // Изменить курс
    private static async Task<IResult> UpdateAsync(
        int id,
        UpdateCourseRequest request,
        AppDbContext db,
        IValidator<UpdateCourseRequest> validator,
        ClaimsPrincipal user,
        CancellationToken cancellationToken)
    {
        if (!TryGetUserId(user, out int userId))
        {
            return Results.Unauthorized();
        }

        var course = await db.Courses
            .Include(c => c.Direction)
            .FirstOrDefaultAsync(
                c => c.Id == id,
                cancellationToken
            );

        if (course is null)
        {
            return Results.NotFound();
        }

        if (course.AuthorId != userId)
        {
            return Results.Forbid();
        }

        var validation = await validator.ValidateAsync(
            request,
            cancellationToken
        );

        if (!validation.IsValid)
        {
            return Results.ValidationProblem(ToErrors(validation));
        }

        var direction = await db.Directions.FirstOrDefaultAsync(
            d => d.Id == request.DirectionId,
            cancellationToken
        );

        if (direction is null)
        {
            return Results.Problem(
                statusCode: 400,
                title: "Некорректное направление",
                detail: "Выбранное направление не существует."
            );
        }

        course.Name = request.Name.Trim();
        course.Lessons = request.Lessons;
        course.Hours = request.Hours;
        course.Price = request.Price;
        course.Level = request.Level;
        course.DirectionId = request.DirectionId;
        course.Direction = direction;

        await db.SaveChangesAsync(cancellationToken);

        return Results.NoContent();
    }

    // Удалить курс
    private static async Task<IResult> DeleteAsync(
        int id,
        AppDbContext db,
        ClaimsPrincipal user,
        CancellationToken cancellationToken)
    {
        if (!TryGetUserId(user, out int userId))
        {
            return Results.Unauthorized();
        }

        var course = await db.Courses.FirstOrDefaultAsync(
            c => c.Id == id,
            cancellationToken
        );

        if (course is null)
        {
            return Results.NotFound();
        }

        if (course.AuthorId != userId)
        {
            return Results.Forbid();
        }

        db.Courses.Remove(course);
        await db.SaveChangesAsync(cancellationToken);

        return Results.NoContent();
    }

    // Преобразование сущности в DTO
    private static CourseResponse ToResponse(Course course)
    {
        return new CourseResponse(
            course.Id,
            course.Name,
            course.Lessons,
            course.Hours,
            course.Price,
            course.Level,
            course.DirectionId,
            course.Direction.Name,
            course.AuthorId,
            course.CoverFileName
        );
    }

    // Преобразование ошибок FluentValidation
    private static Dictionary<string, string[]> ToErrors(
        FluentValidation.Results.ValidationResult validation)
    {
        return validation.Errors
            .GroupBy(error => error.PropertyName)
            .ToDictionary(
                group => group.Key,
                group => group
                    .Select(error => error.ErrorMessage)
                    .ToArray()
            );
    }

    // Получение ID пользователя из JWT
    private static bool TryGetUserId(
        ClaimsPrincipal user,
        out int userId)
    {
        var value =
            user.FindFirst(ClaimTypes.NameIdentifier)?.Value
            ?? user.FindFirst("sub")?.Value;

        return int.TryParse(value, out userId)
            && user.Identity?.IsAuthenticated == true;
    }
}
