import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { adminGuard } from './core/guards/admin.guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'register',
    loadComponent: () =>
      import('./features/auth/register.component').then((m) => m.RegisterComponent),
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./features/layout/shell.component').then((m) => m.ShellComponent),
    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/dashboard/dashboard.component').then((m) => m.DashboardComponent),
      },
      {
        path: 'samples',
        loadComponent: () =>
          import('./features/samples/sample-list.component').then((m) => m.SampleListComponent),
      },
      {
        path: 'samples/:id/edit',
        loadComponent: () =>
          import('./features/samples/sample-form.component').then((m) => m.SampleFormComponent),
      },
      {
        path: 'samples/new',
        loadComponent: () =>
          import('./features/samples/sample-form.component').then((m) => m.SampleFormComponent),
      },
      {
        path: 'samples/:id',
        loadComponent: () =>
          import('./features/samples/sample-detail.component').then((m) => m.SampleDetailComponent),
      },
      {
        path: 'analytics',
        loadComponent: () =>
          import('./features/analytics/analytics.component').then((m) => m.AnalyticsComponent),
      },
      {
        path: 'admin',
        canActivate: [adminGuard],
        loadComponent: () =>
          import('./features/admin/admin.component').then((m) => m.AdminComponent),
      },
    ],
  },
  { path: '**', redirectTo: 'dashboard' },
];
