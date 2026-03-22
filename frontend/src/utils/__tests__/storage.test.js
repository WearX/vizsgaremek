import { vi } from 'vitest';

// Mock constants before importing the module under test
vi.mock('../../config/constants', () => ({
  STORAGE_KEYS: {
    ACCESS_TOKEN: 'access_token',
    USER: 'user',
  },
}));

// Import after mocks are set up
import storageService from '../storage';

describe('StorageService', () => {
  beforeEach(() => {
    sessionStorage.clear();
    vi.restoreAllMocks();
  });

  describe('setToken / getToken / removeToken', () => {
    it('should store a token in sessionStorage', () => {
      storageService.setToken('my-token-123');
      expect(sessionStorage.getItem('access_token')).toBe('my-token-123');
    });

    it('should retrieve a stored token', () => {
      sessionStorage.setItem('access_token', 'my-token-123');
      expect(storageService.getToken()).toBe('my-token-123');
    });

    it('should return null when no token is stored', () => {
      expect(storageService.getToken()).toBeNull();
    });

    it('should remove the token from sessionStorage', () => {
      sessionStorage.setItem('access_token', 'my-token-123');
      storageService.removeToken();
      expect(sessionStorage.getItem('access_token')).toBeNull();
    });

    it('should not store a falsy token value', () => {
      storageService.setToken(null);
      expect(sessionStorage.getItem('access_token')).toBeNull();

      storageService.setToken(undefined);
      expect(sessionStorage.getItem('access_token')).toBeNull();

      storageService.setToken('');
      expect(sessionStorage.getItem('access_token')).toBeNull();
    });
  });

  describe('setUser / getUser / removeUser', () => {
    const mockUser = { id: 1, name: 'Test User', role: 'admin' };

    it('should store user as JSON string in sessionStorage', () => {
      storageService.setUser(mockUser);
      expect(sessionStorage.getItem('user')).toBe(JSON.stringify(mockUser));
    });

    it('should retrieve and parse a stored user', () => {
      sessionStorage.setItem('user', JSON.stringify(mockUser));
      expect(storageService.getUser()).toEqual(mockUser);
    });

    it('should return null when no user is stored', () => {
      expect(storageService.getUser()).toBeNull();
    });

    it('should not store a falsy user value', () => {
      storageService.setUser(null);
      expect(sessionStorage.getItem('user')).toBeNull();

      storageService.setUser(undefined);
      expect(sessionStorage.getItem('user')).toBeNull();
    });

    it('should return null when stored user JSON is corrupted', () => {
      sessionStorage.setItem('user', '{invalid-json}');
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      expect(storageService.getUser()).toBeNull();
      expect(consoleSpy).toHaveBeenCalled();
    });

    it('should remove the user from sessionStorage', () => {
      sessionStorage.setItem('user', JSON.stringify(mockUser));
      storageService.removeUser();
      expect(sessionStorage.getItem('user')).toBeNull();
    });
  });

  describe('clearAuth', () => {
    it('should remove both token and user from sessionStorage', () => {
      sessionStorage.setItem('access_token', 'my-token');
      sessionStorage.setItem('user', JSON.stringify({ id: 1 }));

      storageService.clearAuth();

      expect(sessionStorage.getItem('access_token')).toBeNull();
      expect(sessionStorage.getItem('user')).toBeNull();
    });
  });

  describe('isAuthenticated', () => {
    it('should return true when a token exists', () => {
      sessionStorage.setItem('access_token', 'my-token');
      expect(storageService.isAuthenticated()).toBe(true);
    });

    it('should return false when no token exists', () => {
      expect(storageService.isAuthenticated()).toBe(false);
    });
  });

  describe('getUserRole', () => {
    it('should return the role from stored user', () => {
      sessionStorage.setItem('user', JSON.stringify({ id: 1, role: 'admin' }));
      expect(storageService.getUserRole()).toBe('admin');
    });

    it('should return null when no user is stored', () => {
      expect(storageService.getUserRole()).toBeNull();
    });

    it('should return null when user has no role property', () => {
      sessionStorage.setItem('user', JSON.stringify({ id: 1 }));
      expect(storageService.getUserRole()).toBeNull();
    });
  });
});
