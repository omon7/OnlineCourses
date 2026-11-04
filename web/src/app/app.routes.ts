
import { Routes } from '@angular/router';

import { CourseListComponent } from './pages/course-list/course-list';
import { CourseDetailsComponent } from './pages/course-details/course-details';
import { CourseFormComponent } from './pages/course-form/course-form';
import { LoginComponent } from './pages/login/login';
import { RegisterComponent } from './pages/register/register';
import { NotFoundComponent } from './pages/not-found/not-found';

import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    component: CourseListComponent
  },
  {
    path: 'courses/new',
    component: CourseFormComponent,
    canActivate: [authGuard]
  },
  {
    path: 'courses/:id/edit',
    component: CourseFormComponent,
    canActivate: [authGuard]
  },
  {
    path: 'courses/:id',
    component: CourseDetailsComponent
  },
  {
    path: 'login',
    component: LoginComponent
  },
  {
    path: 'register',
    component: RegisterComponent
  },
  {
    path: '404',
    component: NotFoundComponent
  },
  {
    path: '**',
    component: NotFoundComponent
  }
];
