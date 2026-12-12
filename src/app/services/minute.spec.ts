import { TestBed } from '@angular/core/testing';
import { MinuteService } from './minute';
import { ApiHelperService } from './api-helper.service';

describe('MinuteService', () => {
  let service: MinuteService;
  const apiMock = { get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() };

  beforeEach(() => {
    vi.clearAllMocks();
    TestBed.configureTestingModule({ providers: [{ provide: ApiHelperService, useValue: apiMock }] });
    service = TestBed.inject(MinuteService);
  });

  it('create should POST the minute to /minutes', async () => {
    const input = { content: 'Budget voted', date: '12/12/2026', idAssociation: 1, idVoters: [2, 3] };
    apiMock.post.mockResolvedValue({ id: 7, ...input });

    await service.create(input);

    expect(apiMock.post).toHaveBeenCalledWith({ endpoint: '/minutes', data: input });
  });
});
