import { Routes } from '@angular/router';
import { adminGuard, authGuard, guestGuard, userGuard } from './guards/auth-guard';

// Every page is lazy-loaded: each one becomes its own chunk, downloaded on first visit,
// which keeps the initial bundle small.
export const routes: Routes = [
  { path: 'login', loadComponent: () => import('./login/login').then((m) => m.Login), canActivate: [guestGuard] },
  {
    path: 'register',
    loadComponent: () => import('./register/register').then((m) => m.Register),
    canActivate: [guestGuard],
  },
  {
    path: '',
    loadComponent: () => import('./layout/layout').then((m) => m.Layout),
    canActivate: [authGuard],
    children: [
      {
        path: 'users',
        loadComponent: () => import('./users-list/users-list').then((m) => m.UsersList),
        canActivate: [adminGuard],
      },
      {
        path: 'users/new',
        loadComponent: () => import('./user-create/user-create').then((m) => m.UserCreate),
        canActivate: [adminGuard],
      },
      {
        path: 'users/:id',
        loadComponent: () => import('./user-detail/user-detail').then((m) => m.UserDetail),
        canActivate: [adminGuard],
      },
      {
        path: 'associations',
        loadComponent: () => import('./associations-list/associations-list').then((m) => m.AssociationsList),
      },
      {
        path: 'associations/new',
        loadComponent: () => import('./association-form/association-form').then((m) => m.AssociationForm),
        canActivate: [userGuard],
      },
      {
        path: 'associations/:id',
        loadComponent: () => import('./association-detail/association-detail').then((m) => m.AssociationDetail),
      },
      {
        path: 'associations/:id/edit',
        loadComponent: () => import('./association-form/association-form').then((m) => m.AssociationForm),
      },
      {
        path: 'profile',
        loadComponent: () => import('./profile/profile').then((m) => m.Profile),
        canActivate: [userGuard],
      },
      { path: '', redirectTo: 'associations', pathMatch: 'full' },
    ],
  },
  { path: '**', redirectTo: '' },
];
