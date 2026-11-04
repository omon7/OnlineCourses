
import {
  Component,
  input,
  output
} from '@angular/core';

import { RouterLink } from '@angular/router';
import { Course } from '../../models/course.model';

@Component({
  selector: 'app-course-card',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './course-card.html',
  styleUrl: './course-card.scss'
})
export class CourseCardComponent {
  readonly course = input.required<Course>();

  readonly coverUrl = input<string | null>(null);

  readonly detailsClicked = output<number>();

  formatPrice(price: number): string {
    if (price === 0) {
      return 'Бесплатно';
    }

    return `${new Intl.NumberFormat('ru-RU').format(price)} сум`;
  }

  onDetailsClick(): void {
    this.detailsClicked.emit(this.course().id);
  }
}
