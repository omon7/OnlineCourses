
import { Component, OnInit, inject, signal } from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import {
  ActivatedRoute,
  Router,
  RouterLink
} from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';

import {
  CourseService,
  CourseWriteRequest
} from '../../services/course.service';

import { Course } from '../../models/course.model';

interface DirectionOption {
  id: number;
  name: string;
}

@Component({
  selector: 'app-course-form',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './course-form.html',
  styleUrl: './course-form.scss'
})
export class CourseFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly courseService = inject(CourseService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly directions = signal<DirectionOption[]>([]);
  readonly loading = signal(false);
  readonly submitting = signal(false);
  readonly error = signal<string | null>(null);
  readonly isEditMode = signal(false);

  private courseId: number | null = null;

  readonly levels = ['Junior', 'Middle', 'Senior'];

  readonly form = this.fb.nonNullable.group({
    name: ['', [
      Validators.required,
      Validators.maxLength(150)
    ]],
    lessons: [1, [
      Validators.required,
      Validators.min(1)
    ]],
    hours: [1, [
      Validators.required,
      Validators.min(0.01)
    ]],
    price: [0, [
      Validators.required,
      Validators.min(0)
    ]],
    level: ['Junior', [
      Validators.required
    ]],
    directionId: [0, [
      Validators.required,
      Validators.min(1)
    ]]
  });

  ngOnInit(): void {
    this.loadDirections();

    const id = Number(this.route.snapshot.paramMap.get('id'));

    if (Number.isInteger(id) && id > 0) {
      this.courseId = id;
      this.isEditMode.set(true);
      this.loadCourse(id);
    }
  }

  private loadDirections(): void {
    this.courseService.getCourses(1, 100).subscribe({
      next: response => {
        const uniqueDirections = new Map<number, string>();

        for (const course of response.items ?? []) {
          uniqueDirections.set(
            course.directionId,
            course.directionName
          );
        }

        this.directions.set(
          Array.from(uniqueDirections, ([id, name]) => ({
            id,
            name
          }))
        );
      },
      error: err => {
        console.error('Ошибка загрузки направлений:', err);
        this.error.set('Не удалось загрузить направления.');
      }
    });
  }

  private loadCourse(id: number): void {
    this.loading.set(true);

    this.courseService.getCourseById(id).subscribe({
      next: course => {
        this.form.patchValue({
          name: course.name,
          lessons: course.lessons,
          hours: course.hours,
          price: course.price,
          level: course.level,
          directionId: course.directionId
        });

        this.loading.set(false);
      },
      error: err => {
        console.error('Ошибка загрузки курса:', err);
        this.error.set('Не удалось загрузить курс.');
        this.loading.set(false);
      }
    });
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const request: CourseWriteRequest =
      this.form.getRawValue();

    if (request.hours < request.lessons / 2) {
      this.error.set(
        'Количество часов должно быть не меньше половины количества уроков.'
      );
      return;
    }

    this.error.set(null);
    this.submitting.set(true);

    if (this.isEditMode() && this.courseId !== null) {
      this.courseService.updateCourse(
        this.courseId,
        request
      ).subscribe({
        next: () => {
          this.submitting.set(false);

          void this.router.navigate([
            '/courses',
            this.courseId
          ]);
        },
        error: err => this.handleSubmitError(err)
      });

      return;
    }

    this.courseService.createCourse(request).subscribe({
      next: createdCourse => {
        this.submitting.set(false);

        void this.router.navigate([
          '/courses',
          createdCourse.id
        ]);
      },
      error: err => this.handleSubmitError(err)
    });
  }

  private handleSubmitError(error: HttpErrorResponse): void {
    this.submitting.set(false);

    const validationErrors =
      error.error?.errors as Record<string, string[]> | undefined;

    if (validationErrors) {
      this.error.set(
        Object.values(validationErrors).flat().join(' ')
      );
      return;
    }

    if (error.status === 401) {
      this.error.set('Необходимо войти в аккаунт.');
      return;
    }

    if (error.status === 403) {
      this.error.set('У тебя нет прав на изменение этого курса.');
      return;
    }

    this.error.set(
      error.error?.detail ||
      error.error?.title ||
      'Не удалось сохранить курс.'
    );
  }

  cancel(): void {
    void this.router.navigateByUrl('/');
  }
}
