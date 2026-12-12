
import { Injectable, inject } from '@angular/core';
import { ApiHelperService } from './api-helper.service';

/** Role name per user id, e.g. { 2: 'President', 5: 'Treasurer' }. '' or missing = no role. */
export type RolesByUser = Record<number, string>;

@Injectable({ providedIn: 'root' })
export class RoleService {
  private readonly api = inject(ApiHelperService);

  create(userId: number, associationId: number, name: string): Promise<unknown> {
    return this.api.post({
      endpoint: '/roles',
      data: { idUser: userId, idAssociation: associationId, name },
    });
  }

  update(userId: number, associationId: number, name: string): Promise<unknown> {
    return this.api.put({ endpoint: `/roles/${userId}/${associationId}`, data: { name } });
  }

  delete(userId: number, associationId: number): Promise<unknown> {
    return this.api.delete({ endpoint: `/roles/${userId}/${associationId}` });
  }

  /**
   * Sends only the requests needed to go from the `before` roles to the `after` roles:
   * new role → POST, changed role → PUT, removed role (or removed member) → DELETE.
   */
  async sync(associationId: number, before: RolesByUser, after: RolesByUser): Promise<void> {
    const userIds = new Set([...Object.keys(before), ...Object.keys(after)].map(Number));
    const requests: Promise<unknown>[] = [];

    for (const userId of userIds) {
      const oldRole = (before[userId] ?? '').trim();
      const newRole = (after[userId] ?? '').trim();

      if (oldRole === newRole) {
        continue;
      } else if (!oldRole) {
        requests.push(this.create(userId, associationId, newRole));
      } else if (!newRole) {
        requests.push(this.delete(userId, associationId));
      } else {
        requests.push(this.update(userId, associationId, newRole));
      }
    }

    await Promise.all(requests);
  }
}