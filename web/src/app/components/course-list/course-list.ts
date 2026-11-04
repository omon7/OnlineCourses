
import {
  Component,
  input,
  output
} from '@angular/core';

import { Course } from '../../models/course.model';
import { CourseCardComponent } from '../course-card/course-card';

@Component({
  selector: 'app-course-list-view',
  standalone: true,
  imports: [CourseCardComponent],
  templateUrl: '../course-list.html',
  styleUrl: '../course-list.scss'
})
export class CourseListViewComponent {
  readonly courses = input.required<Course[]>();

  readonly apiBaseUrl = input('http://localhost:5093');

  readonly detailsClicked = output<number>();

  getCoverUrl(fileName: string | null): string | null {
    if (!fileName) {
      return null;
    }

    return `${this.apiBaseUrl()}/uploads/covers/${encodeURIComponent(fileName)}`;
  }

  onDetailsClicked(courseId: number): void {
    this.detailsClicked.emit(courseId);
  }
}
