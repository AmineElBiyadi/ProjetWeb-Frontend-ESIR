import { TestBed } from '@angular/core/testing';
import { UserService } from './user'; 
import { ApiHelperService } from './api-helper.service';

describe('UserService', () => {
  let service: UserService;
  const apiMock = {
    get: vi.fn().mockResolvedValue([]),
    post: vi.fn().mockResolvedValue({}),
    put: vi.fn().mockResolvedValue({}),
    delete: vi.fn().mockResolvedValue(undefined),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    TestBed.configureTestingModule({
      providers: [{ provide: ApiHelperService, useValue: apiMock }],
    });
    service = TestBed.inject(UserService);
  });

  it('getAll should GET /users', async () => {
    await service.getAll();
    expect(apiMock.get).toHaveBeenCalledWith({ endpoint: '/users' });
  });

  it('getById should GET /users/:id', async () => {
    await service.getById(3);
    expect(apiMock.get).toHaveBeenCalledWith({ endpoint: '/users/3' });
  });

  it('create should POST the input to /users', async () => {
    const input = { firstname: 'Jane', lastname: 'Doe', age: 30, password: 'pwd' };
    await service.create(input);
    expect(apiMock.post).toHaveBeenCalledWith({ endpoint: '/users', data: input });
  });

  it('update should PUT the input to /users/:id', async () => {
    const input = { firstname: 'Jane', lastname: 'Doe', age: 31 };
    await service.update(3, input);
    expect(apiMock.put).toHaveBeenCalledWith({ endpoint: '/users/3', data: input });
  });

  it('updatePassword should PUT the current and new password', async () => {
    await service.updatePassword(3, 'old', 'new');
    expect(apiMock.put).toHaveBeenCalledWith({
      endpoint: '/users/3/password',
      data: { currentPassword: 'old', password: 'new' },
    });
  });

  it('delete should DELETE /users/:id', async () => {
    await service.delete(3);
    expect(apiMock.delete).toHaveBeenCalledWith({ endpoint: '/users/3' });
  });
});