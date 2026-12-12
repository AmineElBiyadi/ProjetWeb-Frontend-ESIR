import { Injectable, inject } from '@angular/core';
import { ApiHelperService } from './api-helper.service';
import { User, UserInput, UserSummary } from '../models/user';

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly api = inject(ApiHelperService);

  getAll(): Promise<User[]> {
    return this.api.get({ endpoint: '/users' });
  }

  search(query: string): Promise<UserSummary[]> {
    return this.api.get({ endpoint: '/users/search', queryParams: { q: query } });
  }

  getById(id: number): Promise<User> {
    return this.api.get({ endpoint: `/users/${id}` });
  }

  create(input: UserInput): Promise<User> {
    return this.api.post({ endpoint: '/users', data: input });
  }

  update(id: number, input: UserInput): Promise<User> {
    return this.api.put({ endpoint: `/users/${id}`, data: input });
  }

  updatePassword(id: number, currentPassword: string, password: string): Promise<User> {
    return this.api.put({ endpoint: `/users/${id}/password`, data: { currentPassword, password } });
  }
  
  /** Administrators only: sets a new password without the current one. */
  resetPassword(id: number, password: string): Promise<User> {
    return this.api.put({ endpoint: `/users/${id}/password`, data: { password } });
  }

  delete(id: number): Promise<void> {
    return this.api.delete({ endpoint: `/users/${id}` });
  }
}