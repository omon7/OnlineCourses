
using Microsoft.EntityFrameworkCore;
using OnlineCourses.Api.Models;

namespace OnlineCourses.Api.Data;

public class AppDbContext(
    DbContextOptions<AppDbContext> options
) : DbContext(options)
{
    public DbSet<Course> Courses => Set<Course>();
    public DbSet<Direction> Directions => Set<Direction>();
    public DbSet<AppUser> Users => Set<AppUser>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Настройки направлений
        modelBuilder.Entity<Direction>(entity =>
        {
            entity.Property(d => d.Name)
                .IsRequired()
                .HasMaxLength(100);

            entity.HasIndex(d => d.Name)
                .IsUnique();
        });

        // Настройки курсов
        modelBuilder.Entity<Course>(entity =>
        {
            entity.Property(c => c.Name)
                .IsRequired()
                .HasMaxLength(150);

            entity.Property(c => c.Level)
                .IsRequired()
                .HasMaxLength(30);

            entity.Property(c => c.Hours)
                .HasPrecision(6, 2);

            entity.Property(c => c.Price)
                .HasPrecision(10, 2);

            entity.Property(c => c.CoverFileName)
                .HasMaxLength(255);

            entity.HasOne(c => c.Direction)
                .WithMany(d => d.Courses)
                .HasForeignKey(c => c.DirectionId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(c => c.Author)
                .WithMany(u => u.Courses)
                .HasForeignKey(c => c.AuthorId)
                .IsRequired(false)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // Настройки пользователей
        modelBuilder.Entity<AppUser>(entity =>
        {
            entity.Property(u => u.Email)
                .IsRequired()
                .HasMaxLength(200);

            entity.HasIndex(u => u.Email)
                .IsUnique();

            entity.Property(u => u.DisplayName)
                .IsRequired()
                .HasMaxLength(100);

            entity.Property(u => u.PasswordHash)
                .IsRequired()
                .HasMaxLength(500);
        });

        // Пять начальных направлений
        modelBuilder.Entity<Direction>().HasData(
            new Direction { Id = 1, Name = "Программирование" },
            new Direction { Id = 2, Name = "Веб-разработка" },
            new Direction { Id = 3, Name = "Искусственный интеллект" },
            new Direction { Id = 4, Name = "Кибербезопасность" },
            new Direction { Id = 5, Name = "Анализ данных" }
        );

        // Пять начальных онлайн-курсов
        modelBuilder.Entity<Course>().HasData(
            new Course
            {
                Id = 1,
                Name = "Python с нуля",
                Lessons = 20,
                Hours = 12,
                Price = 150000m,
                Level = "Junior",
                DirectionId = 1,
                AuthorId = null
            },
            new Course
            {
                Id = 2,
                Name = "Основы C#",
                Lessons = 24,
                Hours = 14,
                Price = 180000m,
                Level = "Junior",
                DirectionId = 1,
                AuthorId = null
            },
            new Course
            {
                Id = 3,
                Name = "Angular для начинающих",
                Lessons = 30,
                Hours = 18,
                Price = 250000m,
                Level = "Middle",
                DirectionId = 2,
                AuthorId = null
            },
            new Course
            {
                Id = 4,
                Name = "Введение в искусственный интеллект",
                Lessons = 18,
                Hours = 10,
                Price = 0m,
                Level = "Junior",
                DirectionId = 3,
                AuthorId = null
            },
            new Course
            {
                Id = 5,
                Name = "Основы кибербезопасности",
                Lessons = 16,
                Hours = 8,
                Price = 200000m,
                Level = "Middle",
                DirectionId = 4,
                AuthorId = null
            }
        );
    }
}
