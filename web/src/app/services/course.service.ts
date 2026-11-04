
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  Course,
  CourseListResponse
} from '../models/course.model';

export interface CourseQueryOptions {
  directionId?: number;
  level?: string;
  freeOnly?: boolean;
  sortBy?: 'price' | 'hours';
  sortOrder?: 'asc' | 'desc';
  search?: string;
}

export interface CourseWriteRequest {
  name: string;
  lessons: number;
  hours: number;
  price: number;
  level: string;
  directionId: number;
}

@Injectable({
  providedIn: 'root'
})
export class CourseService {
  private readonly http = inject(HttpClient);

  private readonly apiUrl = 'http://localhost:5093/api/courses';

  /**
   * Формирует реактивный GET-запрос для Angular httpResource.
   */
  getCoursesRequest(
    page: number = 1,
    pageSize: number = 3,
    options: CourseQueryOptions = {}
  ) {
    return {
      url: this.apiUrl,
      params: this.createCourseParams(page, pageSize, options)
    };
  }

  /**
   * Обычный GET-запрос через HttpClient.
   * Сохраняем его для других страниц и компонентов.
   */
  getCourses(
    page: number = 1,
    pageSize: number = 3,
    options: CourseQueryOptions = {}
  ): Observable<CourseListResponse> {
    return this.http.get<CourseListResponse>(
      this.apiUrl,
      {
        params: this.createCourseParams(page, pageSize, options)
      }
    );
  }

  private createCourseParams(
    page: number,
    pageSize: number,
    options: CourseQueryOptions
  ): HttpParams {
    let params = new HttpParams()
      .set('page', page)
      .set('pageSize', pageSize);

    if (options.directionId !== undefined) {
      params = params.set('directionId', options.directionId);
    }

    if (options.level) {
      params = params.set('level', options.level);
    }

    if (options.freeOnly !== undefined) {
      params = params.set('freeOnly', options.freeOnly);
    }

    if (options.sortBy) {
      params = params.set('sortBy', options.sortBy);
    }

    if (options.sortOrder) {
      params = params.set('sortOrder', options.sortOrder);
    }

    if (options.search?.trim()) {
      params = params.set('search', options.search.trim());
    }

    return params;
  }

  getCourseById(id: number): Observable<Course> {
    return this.http.get<Course>(`${this.apiUrl}/${id}`);
  }

  createCourse(request: CourseWriteRequest): Observable<Course> {
    return this.http.post<Course>(this.apiUrl, request);
  }

  updateCourse(
    id: number,
    request: CourseWriteRequest
  ): Observable<void> {
    return this.http.put<void>(
      `${this.apiUrl}/${id}`,
      request
    );
  }

  deleteCourse(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  uploadCover(id: number, file: File): Observable<unknown> {
    const formData = new FormData();
    formData.append('file', file);

    return this.http.post(
      `${this.apiUrl}/${id}/cover`,
      formData
    );
  }
}
