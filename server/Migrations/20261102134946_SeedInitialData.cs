using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace OnlineCourses.Api.Migrations
{
    /// <inheritdoc />
    public partial class SeedInitialData : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.InsertData(
                table: "Directions",
                columns: new[] { "Id", "Name" },
                values: new object[,]
                {
                    { 1, "Программирование" },
                    { 2, "Веб-разработка" },
                    { 3, "Искусственный интеллект" },
                    { 4, "Кибербезопасность" },
                    { 5, "Анализ данных" }
                });

            migrationBuilder.InsertData(
                table: "Courses",
                columns: new[] { "Id", "AuthorId", "CoverFileName", "DirectionId", "Hours", "Lessons", "Level", "Name", "Price" },
                values: new object[,]
                {
                    { 1, null, null, 1, 12m, 20, "Beginner", "Python с нуля", 150000m },
                    { 2, null, null, 1, 14m, 24, "Beginner", "Основы C#", 180000m },
                    { 3, null, null, 2, 18m, 30, "Intermediate", "Angular для начинающих", 250000m },
                    { 4, null, null, 3, 10m, 18, "Beginner", "Введение в искусственный интеллект", 0m },
                    { 5, null, null, 4, 8m, 16, "Intermediate", "Основы кибербезопасности", 200000m }
                });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DeleteData(
                table: "Courses",
                keyColumn: "Id",
                keyValue: 1);

            migrationBuilder.DeleteData(
                table: "Courses",
                keyColumn: "Id",
                keyValue: 2);

            migrationBuilder.DeleteData(
                table: "Courses",
                keyColumn: "Id",
                keyValue: 3);

            migrationBuilder.DeleteData(
                table: "Courses",
                keyColumn: "Id",
                keyValue: 4);

            migrationBuilder.DeleteData(
                table: "Courses",
                keyColumn: "Id",
                keyValue: 5);

            migrationBuilder.DeleteData(
                table: "Directions",
                keyColumn: "Id",
                keyValue: 5);

            migrationBuilder.DeleteData(
                table: "Directions",
                keyColumn: "Id",
                keyValue: 1);

            migrationBuilder.DeleteData(
                table: "Directions",
                keyColumn: "Id",
                keyValue: 2);

            migrationBuilder.DeleteData(
                table: "Directions",
                keyColumn: "Id",
                keyValue: 3);

            migrationBuilder.DeleteData(
                table: "Directions",
                keyColumn: "Id",
                keyValue: 4);
        }
    }
}
