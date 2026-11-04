
import {
  Component,
  input,
  output
} from '@angular/core';

@Component({
  selector: 'app-course-filter',
  standalone: true,
  templateUrl: './course-filter.html',
  styleUrl: './course-filter.scss'
})
export class CourseFilterComponent {
  readonly searchTerm = input('');
  readonly selectedLevel = input('All');
  readonly selectedDirection = input('All');
  readonly selectedFreeOnly = input('All');
  readonly sortOrder = input('default');
  readonly directions = input<string[]>([]);

  readonly searchChange = output<string>();
  readonly levelChange = output<string>();
  readonly directionChange = output<string>();
  readonly freeOnlyChange = output<string>();
  readonly sortChange = output<string>();
}
