import { Routes } from '@angular/router';
import { UsersList } from './users-list/users-list';
import { Login } from './login/login';

export const routes: Routes = [
  {path: 'login', component: Login},
  {path: 'users', component: UsersList},
  {path: '', redirectTo: 'login', pathMatch: 'full'},
];