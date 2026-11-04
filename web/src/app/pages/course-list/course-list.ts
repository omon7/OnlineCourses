
import {
  Component,
  computed,
  inject,
  signal
} from '@angular/core';

import { httpResource } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';

import {
  Course,
  CourseListResponse
} from '../../models/course.model';

import {
  CourseService,
  CourseQueryOptions
} from '../../services/course.service';

import { CourseFilterComponent } from '../../components/course-filter/course-filter';
import { CourseListModule } from '../../components/course-list/course-list.module';

@Component({
  selector: 'app-course-list',
  standalone: true,
  imports: [
    RouterLink,
    CourseFilterComponent,
    CourseListModule
  ],
  templateUrl: './course-list.html',
  styleUrl: './course-list.scss'
})
export class CourseListComponent {
  private readonly courseService = inject(CourseService);
  private readonly router = inject(Router);

  readonly apiBaseUrl = 'http://localhost:5093';

  // Поиск и фильтры
  readonly searchTerm = signal('');
  readonly selectedLevel = signal('All');
  readonly selectedDirection = signal('All');
  readonly selectedFreeOnly = signal('All');
  readonly sortOrder = signal('default');

  // Пагинация
  readonly currentPage = signal(1);
  readonly pageSize = 3;

  /**
   * Отдельный ресурс для получения списка направлений.
   */
  readonly directionResource = httpResource<CourseListResponse>(
    () => this.courseService.getCoursesRequest(1, 100)
  );

  readonly directionCatalog = computed<Course[]>(() => {
    if (!this.directionResource.hasValue()) {
      return [];
    }

    return this.directionResource.value().items ?? [];
  });

  /**
   * Основной ресурс каталога.
   * При изменении страницы, поиска или фильтров
   * Angular автоматически выполняет новый GET-запрос.
   */
  readonly coursesResource = httpResource<CourseListResponse>(
    () => this.courseService.getCoursesRequest(
      this.currentPage(),
      this.pageSize,
      this.getQueryOptions()
    )
  );

  // Список курсов из ответа API
  readonly courses = computed<Course[]>(() => {
    if (!this.coursesResource.hasValue()) {
      return [];
    }

    return this.coursesResource.value().items ?? [];
  });

  // Общее количество курсов с учётом фильтров
  readonly totalCourses = computed(() => {
    if (!this.coursesResource.hasValue()) {
      return 0;
    }

    return this.coursesResource.value().total;
  });

  // Состояния загрузки и ошибки
  readonly loading = computed(
    () => this.coursesResource.isLoading()
  );

  readonly error = computed(() => {
    const requestError = this.coursesResource.error();

    return requestError
      ? 'Не удалось загрузить курсы. Проверь работу сервера.'
      : null;
  });

  // Направления для фильтра
  readonly directions = computed(() =>
    [...new Set(
      this.directionCatalog().map(course => course.directionName)
    )]
      .filter(Boolean)
      .sort((a, b) => a.localeCompare(b, 'ru'))
  );

  readonly filteredCourses = computed(() => this.courses());

  readonly pagedCourses = computed(() => this.courses());

  readonly totalPages = computed(() =>
    Math.max(
      1,
      Math.ceil(this.totalCourses() / this.pageSize)
    )
  );

  readonly safeCurrentPage = computed(() =>
    Math.min(this.currentPage(), this.totalPages())
  );

  /**
   * Формирует параметры GET-запроса
   * на основании выбранных фильтров.
   */
  private getQueryOptions(): CourseQueryOptions {
    const selectedDirection = this.selectedDirection();

    const directionId = selectedDirection === 'All'
      ? undefined
      : this.directionCatalog().find(
          course => course.directionName === selectedDirection
        )?.directionId;

    let sortBy: 'price' | 'hours' | undefined;
    let sortOrder: 'asc' | 'desc' | undefined;

    switch (this.sortOrder()) {
      case 'priceAsc':
        sortBy = 'price';
        sortOrder = 'asc';
        break;

      case 'priceDesc':
        sortBy = 'price';
        sortOrder = 'desc';
        break;

      case 'hoursAsc':
        sortBy = 'hours';
        sortOrder = 'asc';
        break;

      case 'hoursDesc':
        sortBy = 'hours';
        sortOrder = 'desc';
        break;
    }

    return {
      directionId,
      level: this.selectedLevel() === 'All'
        ? undefined
        : this.selectedLevel(),

      freeOnly: this.selectedFreeOnly() === 'Free'
        ? true
        : undefined,

      sortBy,
      sortOrder,
      search: this.searchTerm()
    };
  }

  // Обработчики фильтров
  onSearchChange(value: string): void {
    this.searchTerm.set(value);
    this.currentPage.set(1);
  }

  onLevelChange(value: string): void {
    this.selectedLevel.set(value);
    this.currentPage.set(1);
  }

  onDirectionChange(value: string): void {
    this.selectedDirection.set(value);
    this.currentPage.set(1);
  }

  onFreeOnlyChange(value: string): void {
    this.selectedFreeOnly.set(value);
    this.currentPage.set(1);
  }

  onSortChange(value: string): void {
    this.sortOrder.set(value);
    this.currentPage.set(1);
  }

  // Переход к подробностям курса
  onDetailsClicked(courseId: number): void {
    void this.router.navigate(['/courses', courseId]);
  }

  // Предыдущая страница
  previousPage(): void {
    if (this.currentPage() > 1) {
      this.currentPage.update(page => page - 1);
    }
  }

  // Следующая страница
  nextPage(): void {
    if (this.currentPage() < this.totalPages()) {
      this.currentPage.update(page => page + 1);
    }
  }

  // Форматирование цены
  formatPrice(price: number): string {
    return new Intl.NumberFormat('ru-RU').format(price);
  }

  // Ссылка на обложку курса
  getCoverUrl(fileName: string | null): string | null {
    if (!fileName) {
      return null;
    }

    return `${this.apiBaseUrl}/uploads/covers/${encodeURIComponent(fileName)}`;
  }

  // Сброс всех фильтров
  resetFilters(): void {
    this.searchTerm.set('');
    this.selectedLevel.set('All');
    this.selectedDirection.set('All');
    this.selectedFreeOnly.set('All');
    this.sortOrder.set('default');
    this.currentPage.set(1);
  }
}
