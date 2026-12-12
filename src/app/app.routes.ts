import { Routes } from '@angular/router';
import { Login } from './login/login';
import { Layout } from './layout/layout';
import { UsersList } from './users-list/users-list';
import { authGuard, guestGuard } from './guards/auth-guard';
import { UserDetail } from './user-detail/user-detail';
import { AssociationsList } from './associations-list/associations-list';
import { AssociationDetail } from './association-detail/association-detail';

export const routes: Routes = [
  { path: 'login', component: Login, canActivate: [guestGuard] },
  {
    path: '',
    component: Layout,
    canActivate: [authGuard],
    children: [
      { path: 'users', component: UsersList },
      { path: 'users/:id', component: UserDetail },
      { path: '', redirectTo: 'users', pathMatch: 'full' },
      { path: 'associations', component: AssociationsList },
      { path: 'associations/:id', component: AssociationDetail },
    ],
  },
  { path: '**', redirectTo: '' },
];