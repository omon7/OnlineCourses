
using System.Security.Claims;
using System.Text;
using Microsoft.EntityFrameworkCore;
using OnlineCourses.Api.Data;

namespace OnlineCourses.Api.Endpoints;

public static class CourseCoverEndpoints
{
    private const long MaxFileSize = 5 * 1024 * 1024;

    public static void MapCourseCoverEndpoints(
        this IEndpointRouteBuilder app)
    {
        app.MapPost("/api/courses/{id:int}/cover", UploadAsync)
            .RequireAuthorization()
            .DisableAntiforgery()
            .WithName("UploadCourseCover")
            .WithSummary("Загрузить обложку курса");
    }

    private static async Task<IResult> UploadAsync(
        int id,
        IFormFile? file,
        AppDbContext db,
        IWebHostEnvironment environment,
        ClaimsPrincipal user,
        CancellationToken cancellationToken)
    {
        // Проверка пользователя
        var userIdValue =
            user.FindFirst(ClaimTypes.NameIdentifier)?.Value
            ?? user.FindFirst("sub")?.Value;

        if (!int.TryParse(userIdValue, out var userId))
            return Results.Unauthorized();

        // Проверка существования курса
        var course = await db.Courses.FirstOrDefaultAsync(
            c => c.Id == id,
            cancellationToken);

        if (course is null)
            return Results.NotFound();

        // Проверка авторства
        if (course.AuthorId != userId)
            return Results.Forbid();

        // Проверка наличия файла
        if (file is null || file.Length == 0)
        {
            return Results.Problem(
                statusCode: 400,
                title: "Файл не выбран."
            );
        }

        // Максимальный размер — 5 МБ
        if (file.Length > MaxFileSize)
        {
            return Results.Problem(
                statusCode: 400,
                title: "Файл слишком большой.",
                detail: "Максимальный размер файла — 5 МБ."
            );
        }

        // Разрешённые форматы
        var extension = Path.GetExtension(file.FileName)
            .ToLowerInvariant();

        var expectedContentType = extension switch
        {
            ".jpg" => "image/jpeg",
            ".png" => "image/png",
            ".webp" => "image/webp",
            _ => null
        };

        if (expectedContentType is null ||
            !string.Equals(
                file.ContentType,
                expectedContentType,
                StringComparison.OrdinalIgnoreCase))
        {
            return Results.Problem(
                statusCode: 400,
                title: "Недопустимый формат файла.",
                detail: "Разрешены только JPG, PNG и WebP."
            );
        }

        // Проверка сигнатуры изображения
        if (!await HasValidSignatureAsync(
            file, extension, cancellationToken))
        {
            return Results.Problem(
                statusCode: 400,
                title: "Файл не является корректным изображением."
            );
        }

        // Папка для сохранения
        var webRoot = environment.WebRootPath
            ?? Path.Combine(environment.ContentRootPath, "wwwroot");

        var uploadDirectory = Path.Combine(
            webRoot, "uploads", "covers");

        Directory.CreateDirectory(uploadDirectory);

        // Генерируем уникальное имя
        var fileName = Guid.NewGuid().ToString("N") + extension;

        var filePath = Path.Combine(uploadDirectory, fileName);

        // Сохраняем файл
        await using (var stream = new FileStream(
            filePath,
            FileMode.CreateNew,
            FileAccess.Write,
            FileShare.None,
            81920,
            useAsync: true))
        {
            await file.CopyToAsync(stream, cancellationToken);
        }

        // Запоминаем старую обложку
        var oldFileName = course.CoverFileName;

        course.CoverFileName = fileName;

        try
        {
            await db.SaveChangesAsync(cancellationToken);
        }
        catch
        {
            File.Delete(filePath);
            throw;
        }

        // Удаляем старую обложку после успешного сохранения
        if (!string.IsNullOrWhiteSpace(oldFileName) &&
            oldFileName != fileName &&
            Path.GetFileName(oldFileName) == oldFileName)
        {
            var oldPath = Path.Combine(
                uploadDirectory, oldFileName);

            if (File.Exists(oldPath))
                File.Delete(oldPath);
        }

        return Results.Ok(new
        {
            coverFileName = fileName,
            coverUrl = $"/uploads/covers/{fileName}"
        });
    }

    private static async Task<bool> HasValidSignatureAsync(
        IFormFile file,
        string extension,
        CancellationToken cancellationToken)
    {
        await using var stream = file.OpenReadStream();

        var header = new byte[12];

        var bytesRead = await stream.ReadAsync(
            header.AsMemory(), cancellationToken);

        return extension switch
        {
            ".jpg" =>
                bytesRead >= 3 &&
                header[0] == 0xFF &&
                header[1] == 0xD8 &&
                header[2] == 0xFF,

            ".png" =>
                bytesRead >= 8 &&
                header[0] == 0x89 &&
                header[1] == 0x50 &&
                header[2] == 0x4E &&
                header[3] == 0x47 &&
                header[4] == 0x0D &&
                header[5] == 0x0A &&
                header[6] == 0x1A &&
                header[7] == 0x0A,

            ".webp" =>
                bytesRead >= 12 &&
                Encoding.ASCII.GetString(header, 0, 4) == "RIFF" &&
                Encoding.ASCII.GetString(header, 8, 4) == "WEBP",

            _ => false
        };
    }
}
