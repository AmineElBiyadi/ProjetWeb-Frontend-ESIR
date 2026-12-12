import { Injectable, inject } from '@angular/core';
import { ApiHelperService } from './api-helper.service';
import { Minute, MinuteInput } from '../models/association';

@Injectable({ providedIn: 'root' })
export class MinuteService {
  private readonly api = inject(ApiHelperService);

  /** Presidents and administrators only. The date is "dd/mm/yyyy". */
  create(input: MinuteInput): Promise<Minute> {
    return this.api.post({ endpoint: '/minutes', data: input });
  }
}
