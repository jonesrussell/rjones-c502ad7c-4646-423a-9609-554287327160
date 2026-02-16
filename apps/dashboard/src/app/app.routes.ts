import { Route } from '@angular/router';
import { authGuard } from './core/auth/auth.guard';

export const appRoutes: Route[] = [
  { path: 'login', loadComponent: () => import('./features/login/login.component').then(m => m.LoginComponent) },
  { path: 'register', loadComponent: () => import('./features/onboarding/register.component').then(m => m.RegisterComponent) },
  { path: 'tasks', loadComponent: () => import('./features/tasks/tasks-page.component').then(m => m.TasksPageComponent), canActivate: [authGuard] },
  { path: 'audit', loadComponent: () => import('./features/audit/audit-page.component').then(m => m.AuditPageComponent), canActivate: [authGuard] },
  { path: 'admin', loadComponent: () => import('./features/admin/admin-page.component').then(m => m.AdminPageComponent), canActivate: [authGuard] },
  { path: 'settings/profile', loadComponent: () => import('./features/settings/profile-settings.component').then(m => m.ProfileSettingsComponent), canActivate: [authGuard] },
  { path: '', redirectTo: 'tasks', pathMatch: 'full' },
  { path: '**', redirectTo: 'tasks' },
];
