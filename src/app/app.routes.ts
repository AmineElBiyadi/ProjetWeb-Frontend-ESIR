import { Routes } from '@angular/router';
import { Login } from './login/login';
import { Layout } from './layout/layout';
import { UsersList } from './users-list/users-list';
import { authGuard, guestGuard } from './guards/auth-guard';
import { UserDetail } from './user-detail/user-detail';
import { AssociationsList } from './associations-list/associations-list';
import { AssociationDetail } from './association-detail/association-detail';
import { UserCreate } from './user-create/user-create';
import { Profile } from './profile/profile';


export const routes: Routes = [
  { path: 'login', component: Login, canActivate: [guestGuard] },
  {
    path: '',
    component: Layout,
    canActivate: [authGuard],
    children: [
      { path: 'users', component: UsersList },
      { path: 'users/new', component: UserCreate },
      { path: 'users/:id', component: UserDetail },
      { path: 'associations', component: AssociationsList },
      { path: 'associations/:id', component: AssociationDetail },
      { path: '', redirectTo: 'users', pathMatch: 'full' },
      { path: 'profile', component: Profile },
    ],
  },
  { path: '**', redirectTo: '' },
];