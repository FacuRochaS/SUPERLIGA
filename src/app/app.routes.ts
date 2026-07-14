import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },

  {
    path: 'login',
    canActivate: [authGuard],
    loadComponent: () => import('./login/login.component').then(m => m.LoginComponent),
  },

  {
    path: 'app',
    canActivate: [authGuard],
    loadComponent: () => import('./app-layout/app-layout.component').then(m => m.AppLayoutComponent),
    children: [
      { path: '', redirectTo: 'roster', pathMatch: 'full' },
      {
        path: 'roster',
        loadComponent: () => import('./roster/roster.component').then(m => m.RosterComponent),
      },
      {
        path: 'calendario',
        loadComponent: () => import('./locked-feature/locked-feature.component').then(m => m.LockedFeatureComponent),
        data: { section: 'Calendario' },
      },
      {
        path: 'mercado',
        loadComponent: () => import('./locked-feature/locked-feature.component').then(m => m.LockedFeatureComponent),
        data: { section: 'Mercado' },
      },
      {
        path: 'sorteos',
        loadComponent: () => import('./locked-feature/locked-feature.component').then(m => m.LockedFeatureComponent),
        data: { section: 'Sorteos' },
      },
    ],
  },

  { path: '**', redirectTo: '/login' },
];
