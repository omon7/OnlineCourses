
using FluentValidation;
using OnlineCourses.Api.DTOs;

namespace OnlineCourses.Api.Validators;

// Проверка при создании курса
public sealed class CreateCourseRequestValidator
    : AbstractValidator<CreateCourseRequest>
{
    public CreateCourseRequestValidator()
    {
        RuleFor(x => x.Name)
            .NotEmpty()
            .WithMessage("Название курса обязательно.")
            .MaximumLength(150)
            .WithMessage("Название не должно превышать 150 символов.");

        RuleFor(x => x.Lessons)
            .GreaterThan(0)
            .WithMessage("Количество уроков должно быть больше нуля.");

        RuleFor(x => x.Hours)
            .GreaterThan(0)
            .WithMessage("Количество часов должно быть больше нуля.")
            .Must((request, hours) =>
                hours >= request.Lessons / 2m)
            .WithMessage(
                "Количество часов не может быть меньше половины количества уроков."
            );

        RuleFor(x => x.Price)
            .GreaterThanOrEqualTo(0)
            .WithMessage("Цена не может быть отрицательной.");

        RuleFor(x => x.Level)
            .NotEmpty()
            .WithMessage("Уровень курса обязателен.")
            .Must(level =>
                level is "Junior" or "Middle" or "Senior")
            .WithMessage(
                "Уровень должен быть Junior, Middle или Senior."
            );

        RuleFor(x => x.DirectionId)
            .GreaterThan(0)
            .WithMessage("Необходимо выбрать направление.");
    }
}

// Проверка при редактировании курса
public sealed class UpdateCourseRequestValidator
    : AbstractValidator<UpdateCourseRequest>
{
    public UpdateCourseRequestValidator()
    {
        RuleFor(x => x.Name)
            .NotEmpty()
            .WithMessage("Название курса обязательно.")
            .MaximumLength(150)
            .WithMessage("Название не должно превышать 150 символов.");

        RuleFor(x => x.Lessons)
            .GreaterThan(0)
            .WithMessage("Количество уроков должно быть больше нуля.");

        RuleFor(x => x.Hours)
            .GreaterThan(0)
            .WithMessage("Количество часов должно быть больше нуля.")
            .Must((request, hours) =>
                hours >= request.Lessons / 2m)
            .WithMessage(
                "Количество часов не может быть меньше половины количества уроков."
            );

        RuleFor(x => x.Price)
            .GreaterThanOrEqualTo(0)
            .WithMessage("Цена не может быть отрицательной.");

        RuleFor(x => x.Level)
            .NotEmpty()
            .WithMessage("Уровень курса обязателен.")
            .Must(level =>
                level is "Junior" or "Middle" or "Senior")
            .WithMessage(
                "Уровень должен быть Junior, Middle или Senior."
            );

        RuleFor(x => x.DirectionId)
            .GreaterThan(0)
            .WithMessage("Необходимо выбрать направление.");
    }
}
