import { TestBed } from '@angular/core/testing';
import { AssociationService } from './association';
import { ApiHelperService } from './api-helper.service';
import { Association } from '../models/association';

describe('AssociationService', () => {
  let service: AssociationService;
  const apiMock = { get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() };

  const associations: Association[] = [
    { id: 1, name: 'Chess', owner: null, members: [{ id: 2, name: 'Doe', firstname: 'John', age: 23, role: 'president' }] },
    { id: 2, name: 'Tennis', owner: null, members: [{ id: 3, name: 'Smith', firstname: 'Jane', age: 30, role: '' }] },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
    TestBed.configureTestingModule({ providers: [{ provide: ApiHelperService, useValue: apiMock }] });
    service = TestBed.inject(AssociationService);
  });

  it('getAll should GET /associations', async () => {
    apiMock.get.mockResolvedValue(associations);
    expect(await service.getAll()).toEqual(associations);
    expect(apiMock.get).toHaveBeenCalledWith({ endpoint: '/associations' });
  });

  it('create should POST name and user ids', async () => {
    await service.create({ name: 'Chess', idUsers: [1, 2] });
    expect(apiMock.post).toHaveBeenCalledWith({ endpoint: '/associations', data: { name: 'Chess', idUsers: [1, 2] } });
  });

  it('delete should DELETE /associations/:id', async () => {
    await service.delete(4);
    expect(apiMock.delete).toHaveBeenCalledWith({ endpoint: '/associations/4' });
  });

  it('getByMember should keep only the associations of that user', async () => {
    apiMock.get.mockResolvedValue(associations);
    const result = await service.getByMember(2);
    expect(result.map((a) => a.name)).toEqual(['Chess']);
  });

  it('getMinutes should GET the minutes sorted by date, newest first', async () => {
    apiMock.get.mockResolvedValue([]);
    await service.getMinutes(3);
    expect(apiMock.get).toHaveBeenCalledWith({
      endpoint: '/associations/3/minutes',
      queryParams: { sort: 'date', order: 'DESC' },
    });
  });
});