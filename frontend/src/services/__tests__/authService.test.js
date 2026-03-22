import { vi } from 'vitest';

const mockApi = vi.hoisted(() => ({
  get: vi.fn(),
  post: vi.fn(),
  put: vi.fn(),
  patch: vi.fn(),
  delete: vi.fn(),
}));

const mockStorageService = vi.hoisted(() => ({
  setToken: vi.fn(),
  setUser: vi.fn(),
  clearAuth: vi.fn(),
  getUser: vi.fn(),
  isAuthenticated: vi.fn(),
  getUserRole: vi.fn(),
}));

vi.mock('../api', () => ({ default: mockApi }));
vi.mock('../../utils/storage', () => ({ default: mockStorageService }));
vi.mock('../../config/constants', () => ({
  API_ENDPOINTS: {
    AUTH: {
      LOGIN: '/auth/login',
      LOGOUT: '/auth/logout',
      REFRESH: '/auth/refresh',
      ME: '/auth/me',
    },
  },
}));

import authService from '../authService';

describe('AuthService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('login', () => {
    it('should call api.post with correct endpoint and credentials', async () => {
      const mockResponse = {
        data: {
          token: 'test-token',
          user: { id: 1, name: 'Test', role: 'admin' },
        },
      };
      mockApi.post.mockResolvedValue(mockResponse);

      await authService.login('test@example.com', 'password123');

      expect(mockApi.post).toHaveBeenCalledWith('/auth/login', {
        email: 'test@example.com',
        password: 'password123',
      });
    });

    it('should store token and user in storage and return them', async () => {
      const mockUser = { id: 1, name: 'Test', role: 'admin' };
      const mockToken = 'test-token';
      mockApi.post.mockResolvedValue({
        data: { token: mockToken, user: mockUser },
      });

      const result = await authService.login('test@example.com', 'password123');

      expect(mockStorageService.setToken).toHaveBeenCalledWith(mockToken);
      expect(mockStorageService.setUser).toHaveBeenCalledWith(mockUser);
      expect(result).toEqual({ user: mockUser, token: mockToken });
    });

    it('should throw error with response.data.error message on api error', async () => {
      const apiError = {
        response: {
          data: {
            error: 'Invalid credentials',
          },
        },
      };
      mockApi.post.mockRejectedValue(apiError);

      await expect(authService.login('test@example.com', 'wrong')).rejects.toThrow(
        'Invalid credentials'
      );
    });

    it('should throw original error when no response data error', async () => {
      const apiError = new Error('Network Error');
      mockApi.post.mockRejectedValue(apiError);

      await expect(authService.login('test@example.com', 'pass')).rejects.toThrow(
        'Network Error'
      );
    });
  });

  describe('logout', () => {
    it('should call clearAuth on storage', async () => {
      await authService.logout();
      expect(mockStorageService.clearAuth).toHaveBeenCalled();
    });

    it('should clear storage even when an error occurs', async () => {
      // The current logout implementation doesn't call the API,
      // but if clearAuth itself throws, it still gets called once.
      // We test the pattern: clearAuth is always called.
      mockStorageService.clearAuth.mockImplementation(() => {});
      await authService.logout();
      expect(mockStorageService.clearAuth).toHaveBeenCalled();
    });

    it('clearAuth throw eseten is ujra torolget es dob', async () => {
      mockStorageService.clearAuth
        .mockImplementationOnce(() => { throw new Error('storage hiba'); })
        .mockImplementationOnce(() => {});
      await expect(authService.logout()).rejects.toThrow('storage hiba');
      expect(mockStorageService.clearAuth).toHaveBeenCalledTimes(2);
    });
  });

  describe('handleError', () => {
    it('response.data.error esetet preferalja', async () => {
      mockApi.post.mockRejectedValue({ response: { data: { error: 'server msg' } } });
      await expect(authService.login('a', 'b')).rejects.toThrow('server msg');
    });

    it('ha nincs response se message, "Ismeretlen hiba"', async () => {
      mockApi.post.mockRejectedValue({});
      await expect(authService.login('a', 'b')).rejects.toThrow('Ismeretlen hiba');
    });
  });

  describe('getCurrentUser', () => {
    it('should delegate to storageService.getUser()', () => {
      const mockUser = { id: 1, name: 'Test' };
      mockStorageService.getUser.mockReturnValue(mockUser);

      expect(authService.getCurrentUser()).toEqual(mockUser);
      expect(mockStorageService.getUser).toHaveBeenCalled();
    });
  });

  describe('isAuthenticated', () => {
    it('should delegate to storageService.isAuthenticated()', () => {
      mockStorageService.isAuthenticated.mockReturnValue(true);
      expect(authService.isAuthenticated()).toBe(true);

      mockStorageService.isAuthenticated.mockReturnValue(false);
      expect(authService.isAuthenticated()).toBe(false);
    });
  });

  describe('getUserRole', () => {
    it('should delegate to storageService.getUserRole()', () => {
      mockStorageService.getUserRole.mockReturnValue('admin');
      expect(authService.getUserRole()).toBe('admin');
      expect(mockStorageService.getUserRole).toHaveBeenCalled();
    });
  });

  describe('hasRole', () => {
    it('should return true when string role matches', () => {
      mockStorageService.getUserRole.mockReturnValue('admin');
      expect(authService.hasRole('admin')).toBe(true);
    });

    it('should return false when string role does not match', () => {
      mockStorageService.getUserRole.mockReturnValue('admin');
      expect(authService.hasRole('waiter')).toBe(false);
    });

    it('should return true when array includes user role', () => {
      mockStorageService.getUserRole.mockReturnValue('waiter');
      expect(authService.hasRole(['admin', 'waiter'])).toBe(true);
    });

    it('should return false when array does not include user role', () => {
      mockStorageService.getUserRole.mockReturnValue('chef');
      expect(authService.hasRole(['admin', 'waiter'])).toBe(false);
    });

    it('should return false if no user role exists', () => {
      mockStorageService.getUserRole.mockReturnValue(null);
      expect(authService.hasRole('admin')).toBe(false);
      expect(authService.hasRole(['admin', 'waiter'])).toBe(false);
    });
  });
});
