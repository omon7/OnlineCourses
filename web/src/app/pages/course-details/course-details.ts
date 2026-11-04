
import {
  Component,
  OnInit,
  computed,
  inject,
  signal
} from '@angular/core';

import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { Course } from '../../models/course.model';
import { CourseService } from '../../services/course.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-course-details',
  imports: [RouterLink],
  templateUrl: './course-details.html',
  styleUrl: './course-details.scss'
})
export class CourseDetailsComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  private readonly courseService = inject(CourseService);
  private readonly authService = inject(AuthService);

  readonly course = signal<Course | null>(null);
  readonly loading = signal(true);
  readonly deleting = signal(false);
  readonly uploadingCover = signal(false);

  readonly error = signal<string | null>(null);
  readonly deleteError = signal<string | null>(null);
  readonly coverError = signal<string | null>(null);
  readonly coverMessage = signal<string | null>(null);

  readonly apiBaseUrl = 'http://localhost:5093';

  readonly isOwner = computed(() => {
    const course = this.course();
    const user = this.authService.currentUser();

    return !!course &&
      !!user &&
      course.authorId === user.id;
  });

  ngOnInit(): void {
    const id = Number(
      this.route.snapshot.paramMap.get('id')
    );

    if (!Number.isInteger(id) || id <= 0) {
      this.error.set('Некорректный номер курса.');
      this.loading.set(false);
      return;
    }

    this.loadCourse(id);
  }

  private loadCourse(id: number): void {
    this.loading.set(true);
    this.error.set(null);

    this.courseService.getCourseById(id).subscribe({
      next: course => {
        this.course.set(course);
        this.loading.set(false);
      },

      error: err => {
        console.error('Ошибка загрузки курса:', err);

        this.error.set(
          err.status === 404
            ? 'Курс не найден.'
            : 'Не удалось загрузить информацию о курсе.'
        );

        this.loading.set(false);
      }
    });
  }

  getCoverUrl(fileName: string | null): string | null {
    if (!fileName) {
      return null;
    }

    return `${this.apiBaseUrl}/uploads/covers/${encodeURIComponent(fileName)}`;
  }

  formatPrice(price: number): string {
    if (price === 0) {
      return 'Бесплатно';
    }

    return `${new Intl.NumberFormat('ru-RU').format(price)} сум`;
  }

  // Удаление курса владельцем
  deleteCourse(): void {
    const course = this.course();

    if (!course || !this.isOwner() || this.deleting()) {
      return;
    }

    const confirmed = window.confirm(
      `Ты действительно хочешь удалить курс "${course.name}"?`
    );

    if (!confirmed) {
      return;
    }

    this.deleting.set(true);
    this.deleteError.set(null);

    this.courseService.deleteCourse(course.id).subscribe({
      next: () => {
        this.deleting.set(false);
        void this.router.navigateByUrl('/');
      },

      error: err => {
        console.error('Ошибка удаления курса:', err);

        this.deleting.set(false);

        if (err.status === 401) {
          this.deleteError.set('Необходимо войти в аккаунт.');
        } else if (err.status === 403) {
          this.deleteError.set('У тебя нет прав на удаление этого курса.');
        } else {
          this.deleteError.set('Не удалось удалить курс. Попробуй ещё раз.');
        }
      }
    });
  }

  // Загрузка обложки курса
  onCoverSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    const course = this.course();

    if (!file || !course) {
      return;
    }

    this.coverError.set(null);
    this.coverMessage.set(null);

    if (!this.isOwner()) {
      this.coverError.set('Только автор курса может менять обложку.');
      input.value = '';
      return;
    }

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp'
    ];

    if (!allowedTypes.includes(file.type)) {
      this.coverError.set('Разрешены только JPG, PNG и WebP.');
      input.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      this.coverError.set('Размер изображения не должен превышать 5 МБ.');
      input.value = '';
      return;
    }

    this.uploadingCover.set(true);

    this.courseService.uploadCover(course.id, file).subscribe({
      next: () => {
        this.uploadingCover.set(false);
        this.coverMessage.set('Обложка успешно обновлена.');
        input.value = '';

        this.loadCourse(course.id);
      },

      error: err => {
        console.error('Ошибка загрузки обложки:', err);

        this.uploadingCover.set(false);
        input.value = '';

        if (err.status === 401) {
          this.coverError.set('Необходимо войти в аккаунт.');
        } else if (err.status === 403) {
          this.coverError.set('Только автор курса может менять обложку.');
        } else {
          this.coverError.set(
            err.error?.detail ||
            'Не удалось загрузить изображение. Проверь формат и размер файла.'
          );
        }
      }
    });
  }
}
