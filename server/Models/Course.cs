namespace OnlineCourses.Api.Models;

public class Course
{
    public int Id { get; set; }

    public string Name { get; set; } = string.Empty;

    public int Lessons { get; set; }

    public decimal Hours { get; set; }

    public decimal Price { get; set; }

    public string Level { get; set; } = string.Empty;

    public int DirectionId { get; set; }

    public Direction Direction { get; set; } = null!;
    
public int? AuthorId { get; set; }

public AppUser? Author { get; set; }

    public string? CoverFileName { get; set; }
}