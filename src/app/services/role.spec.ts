import { TestBed } from '@angular/core/testing';
import { RoleService } from './role';
import { ApiHelperService } from './api-helper.service';

describe('RoleService', () => {
  let service: RoleService;
  const apiMock = {
    post: vi.fn().mockResolvedValue({}),
    put: vi.fn().mockResolvedValue({}),
    delete: vi.fn().mockResolvedValue({}),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    TestBed.configureTestingModule({ providers: [{ provide: ApiHelperService, useValue: apiMock }] });
    service = TestBed.inject(RoleService);
  });

  it('should create a role that did not exist', async () => {
    await service.sync(7, {}, { 2: 'President' });
    expect(apiMock.post).toHaveBeenCalledWith({
      endpoint: '/roles',
      data: { idUser: 2, idAssociation: 7, name: 'President' },
    });
  });

  it('should update a role that changed', async () => {
    await service.sync(7, { 2: 'President' }, { 2: 'Treasurer' });
    expect(apiMock.put).toHaveBeenCalledWith({ endpoint: '/roles/2/7', data: { name: 'Treasurer' } });
  });

  it('should delete a role that was cleared or whose member was removed', async () => {
    await service.sync(7, { 2: 'President', 3: 'Secretary' }, { 2: '' });
    expect(apiMock.delete).toHaveBeenCalledWith({ endpoint: '/roles/2/7' });
    expect(apiMock.delete).toHaveBeenCalledWith({ endpoint: '/roles/3/7' });
  });

  it('should send nothing when nothing changed (ignoring spaces)', async () => {
    await service.sync(7, { 2: 'President', 3: '' }, { 2: ' President ', 3: '' });
    expect(apiMock.post).not.toHaveBeenCalled();
    expect(apiMock.put).not.toHaveBeenCalled();
    expect(apiMock.delete).not.toHaveBeenCalled();
  });
});