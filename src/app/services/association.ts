import { Injectable, inject } from '@angular/core';
import { ApiHelperService } from './api-helper.service';
import { Association, AssociationInput } from '../models/association';

@Injectable({ providedIn: 'root' })
export class AssociationService {
  private readonly api = inject(ApiHelperService);

  getAll(): Promise<Association[]> {
    return this.api.get({ endpoint: '/associations' });
  }

  getById(id: number): Promise<Association> {
    return this.api.get({ endpoint: `/associations/${id}` });
  }

  create(input: AssociationInput): Promise<Association> {
    return this.api.post({ endpoint: '/associations', data: input });
  }

  update(id: number, input: AssociationInput): Promise<Association> {
    return this.api.put({ endpoint: `/associations/${id}`, data: input });
  }

  delete(id: number): Promise<void> {
    return this.api.delete({ endpoint: `/associations/${id}` });
  }

  /** Associations in which the given user is a member. */
  async getByMember(userId: number): Promise<Association[]> {
    const associations = await this.getAll();
    return associations.filter((association) =>
      association.members.some((member) => member.id === userId),
    );
  }
}