import { describe, it, expect, vi, beforeEach } from 'vitest';

// Capture interceptor callbacks
let requestFulfilled, requestRejected;
let responseFulfilled, responseRejected;

const mockAxiosInstance = {
  interceptors: {
    request: {
      use: vi.fn((fulfilled, rejected) => {
        requestFulfilled = fulfilled;
        requestRejected = rejected;
      }),
    },
    response: {
      use: vi.fn((fulfilled, rejected) => {
        responseFulfilled = fulfilled;
        responseRejected = rejected;
      }),
    },
  },
};

const mockCreate = vi.hoisted(() => vi.fn());

vi.mock('axios', () => ({
  default: {
    create: mockCreate,
  },
}));

vi.mock('../../config/constants', () => ({
  API_BASE_URL: 'http://localhost:3000/api',
  HTTP_STATUS: {
    OK: 200,
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
  },
  REQUEST_TIMEOUT: 30000,
}));

const mockStorageService = {
  getToken: vi.fn(),
  clearAuth: vi.fn(),
};

vi.mock('../../utils/storage', () => ({
  default: mockStorageService,
}));

describe('api service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockCreate.mockReturnValue(mockAxiosInstance);
  });

  async function loadApi() {
    // Reset module to re-trigger interceptor registration
    vi.resetModules();
    // Re-apply the mocks after resetModules
    mockCreate.mockReturnValue(mockAxiosInstance);
    await import('../api.js');
  }

  it('creates axios instance with correct config', async () => {
    await loadApi();
    expect(mockCreate).toHaveBeenCalledWith({
      baseURL: 'http://localhost:3000/api',
      timeout: 30000,
      headers: { 'Content-Type': 'application/json' },
    });
  });

  it('registers request and response interceptors', async () => {
    await loadApi();
    expect(mockAxiosInstance.interceptors.request.use).toHaveBeenCalled();
    expect(mockAxiosInstance.interceptors.response.use).toHaveBeenCalled();
  });

  describe('request interceptor', () => {
    beforeEach(async () => {
      await loadApi();
    });

    it('adds Bearer token when token exists', () => {
      mockStorageService.getToken.mockReturnValue('test-token-123');
      const config = { headers: {} };

      const result = requestFulfilled(config);

      expect(result.headers.Authorization).toBe('Bearer test-token-123');
    });

    it('does not add auth header when no token', () => {
      mockStorageService.getToken.mockReturnValue(null);
      const config = { headers: {} };

      const result = requestFulfilled(config);

      expect(result.headers.Authorization).toBeUndefined();
    });

    it('rejects error on request error', async () => {
      const error = new Error('Request failed');

      await expect(requestRejected(error)).rejects.toThrow('Request failed');
    });
  });

  describe('response interceptor', () => {
    beforeEach(async () => {
      await loadApi();
      // Reset window.location for redirect tests
      delete window.location;
      window.location = { href: '' };
    });

    it('passes through successful responses', () => {
      const response = { data: { message: 'ok' }, status: 200 };

      const result = responseFulfilled(response);

      expect(result).toBe(response);
    });

    it('clears auth and redirects to /login on 401', async () => {
      const error = {
        response: { status: 401 },
      };

      await expect(responseRejected(error)).rejects.toBe(error);
      expect(mockStorageService.clearAuth).toHaveBeenCalled();
      expect(window.location.href).toBe('/login');
    });

    it('redirects to /unauthorized on 403', async () => {
      const error = {
        response: { status: 403 },
      };

      await expect(responseRejected(error)).rejects.toBe(error);
      expect(window.location.href).toBe('/unauthorized');
    });

    it('rejects error on other response errors without redirect', async () => {
      const error = {
        response: { status: 500 },
      };

      await expect(responseRejected(error)).rejects.toBe(error);
      expect(mockStorageService.clearAuth).not.toHaveBeenCalled();
    });

    it('rejects error when no response object (network error)', async () => {
      const error = new Error('Network Error');

      await expect(responseRejected(error)).rejects.toThrow('Network Error');
      expect(mockStorageService.clearAuth).not.toHaveBeenCalled();
    });
  });
});
