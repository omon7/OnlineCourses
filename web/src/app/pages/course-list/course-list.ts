
import {
  Component,
  OnInit,
  computed,
  inject,
  signal
} from '@angular/core';

import { Router, RouterLink } from '@angular/router';

import { Course } from '../../models/course.model';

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
export class CourseListComponent implements OnInit {
  private readonly courseService = inject(CourseService);
  private readonly router = inject(Router);

  readonly courses = signal<Course[]>([]);
  readonly directionCatalog = signal<Course[]>([]);

  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  readonly apiBaseUrl = 'http://localhost:5093';

  readonly searchTerm = signal('');
  readonly selectedLevel = signal('All');
  readonly selectedDirection = signal('All');
  readonly selectedFreeOnly = signal('All');
  readonly sortOrder = signal('default');

  readonly currentPage = signal(1);
  readonly pageSize = 3;
  readonly totalCourses = signal(0);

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
    Math.max(1, Math.ceil(this.totalCourses() / this.pageSize))
  );

  readonly safeCurrentPage = computed(() =>
    Math.min(this.currentPage(), this.totalPages())
  );

  ngOnInit(): void {
    this.loadDirectionCatalog();
    this.loadCourses();
  }

  private loadDirectionCatalog(): void {
    this.courseService.getCourses(1, 100).subscribe({
      next: response => {
        this.directionCatalog.set(response.items ?? []);
      },
      error: err => {
        console.error('Ошибка загрузки направлений:', err);
      }
    });
  }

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

  private loadCourses(): void {
    this.loading.set(true);
    this.error.set(null);

    this.courseService.getCourses(
      this.currentPage(),
      this.pageSize,
      this.getQueryOptions()
    ).subscribe({
      next: response => {
        this.courses.set(response.items ?? []);
        this.totalCourses.set(response.total);
        this.loading.set(false);
      },
      error: err => {
        console.error('Ошибка загрузки курсов:', err);
        this.error.set(
          'Не удалось загрузить курсы. Проверь работу сервера.'
        );
        this.loading.set(false);
      }
    });
  }

  onSearchChange(value: string): void {
    this.searchTerm.set(value);
    this.currentPage.set(1);
    this.loadCourses();
  }

  onLevelChange(value: string): void {
    this.selectedLevel.set(value);
    this.currentPage.set(1);
    this.loadCourses();
  }

  onDirectionChange(value: string): void {
    this.selectedDirection.set(value);
    this.currentPage.set(1);
    this.loadCourses();
  }

  onFreeOnlyChange(value: string): void {
    this.selectedFreeOnly.set(value);
    this.currentPage.set(1);
    this.loadCourses();
  }

  onSortChange(value: string): void {
    this.sortOrder.set(value);
    this.currentPage.set(1);
    this.loadCourses();
  }

  onDetailsClicked(courseId: number): void {
    void this.router.navigate(['/courses', courseId]);
  }

  previousPage(): void {
    if (this.currentPage() > 1) {
      this.currentPage.update(page => page - 1);
      this.loadCourses();
    }
  }

  nextPage(): void {
    if (this.currentPage() < this.totalPages()) {
      this.currentPage.update(page => page + 1);
      this.loadCourses();
    }
  }

  formatPrice(price: number): string {
    return new Intl.NumberFormat('ru-RU').format(price);
  }

  getCoverUrl(fileName: string | null): string | null {
    if (!fileName) {
      return null;
    }

    return `${this.apiBaseUrl}/uploads/covers/${encodeURIComponent(fileName)}`;
  }

  resetFilters(): void {
    this.searchTerm.set('');
    this.selectedLevel.set('All');
    this.selectedDirection.set('All');
    this.selectedFreeOnly.set('All');
    this.sortOrder.set('default');
    this.currentPage.set(1);
    this.loadCourses();
  }
}
