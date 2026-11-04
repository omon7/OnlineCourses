export interface Course {
  id: number;
  name: string;
  lessons: number;
  hours: number;
  price: number;
  level: string;
  directionId: number;
  directionName: string;
  authorId: number | null;
  coverFileName: string | null;
}

export interface CourseListResponse {
  items: Course[];
  page: number;
  pageSize: number;
  total: number;
}