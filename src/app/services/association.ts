import { Injectable, inject } from '@angular/core';
import { ApiHelperService } from './api-helper.service';
import { Association, AssociationInput, Minute } from '../models/association';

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

  join(id: number): Promise<Association> {
    return this.api.post({ endpoint: `/associations/${id}/join` });
  }

  leave(id: number): Promise<Association> {
    return this.api.post({ endpoint: `/associations/${id}/leave` });
  }

  transferOwnership(id: number, userId: number): Promise<Association> {
    return this.api.put({ endpoint: `/associations/${id}/owner`, data: { userId } });
  }

  getMinutes(associationId: number): Promise<Minute[]> {
    return this.api.get({
      endpoint: `/associations/${associationId}/minutes`,
      queryParams: { sort: 'date', order: 'DESC' },
    });
  }

  async getByMember(userId: number): Promise<Association[]> {
    const associations = await this.getAll();
    return associations.filter((association) =>
      association.members.some((member) => member.id === userId),
    );
  }
}