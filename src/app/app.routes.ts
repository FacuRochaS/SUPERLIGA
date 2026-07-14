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
    path: 'register',
    canActivate: [authGuard],
    loadComponent: () => import('./register/register.component').then(m => m.RegisterComponent),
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
        path: 'roster/:id',
        loadComponent: () => import('./competitor-roster/competitor-roster.component').then(m => m.CompetitorRosterComponent),
      },

      {
        path: 'pokedex',
        loadComponent: () => import('./pokedex/pokedex.component').then(m => m.PokedexComponent),
      },

      {
        path: 'mi-bolsa',
        loadComponent: () => import('./mi-bolsa/mi-bolsa.component').then(m => m.MiBolsaComponent),
      },

      {
        path: 'perfil/editar',
        loadComponent: () => import('./profile-edit/profile-edit.component').then(m => m.ProfileEditComponent),
      },

      {
        path: 'calendario',
        loadComponent: () => import('./locked-feature/locked-feature.component').then(m => m.LockedFeatureComponent),
        data: { section: 'Calendario' },
      },

      {
        path: 'mercado',
        loadComponent: () => import('./market/market.component').then(m => m.MarketComponent),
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
