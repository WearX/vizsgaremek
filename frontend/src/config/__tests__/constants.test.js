import {
  API_BASE_URL,
  USER_ROLES,
  ROUTES,
  ROLE_ROUTES,
  STORAGE_KEYS,
  API_ENDPOINTS,
  HTTP_STATUS,
  REQUEST_TIMEOUT,
} from '../constants';

describe('constants', () => {
  describe('API_BASE_URL', () => {
    it('should be defined', () => {
      expect(API_BASE_URL).toBeDefined();
    });
  });

  describe('USER_ROLES', () => {
    it('should have ADMIN = "admin"', () => {
      expect(USER_ROLES.ADMIN).toBe('admin');
    });

    it('should have WAITER = "waiter"', () => {
      expect(USER_ROLES.WAITER).toBe('waiter');
    });

    it('should have CHEF = "chef"', () => {
      expect(USER_ROLES.CHEF).toBe('chef');
    });
  });

  describe('ROUTES', () => {
    it('should have HOME = "/"', () => {
      expect(ROUTES.HOME).toBe('/');
    });

    it('should have LOGIN = "/login"', () => {
      expect(ROUTES.LOGIN).toBe('/login');
    });

    it('should have UNAUTHORIZED = "/unauthorized"', () => {
      expect(ROUTES.UNAUTHORIZED).toBe('/unauthorized');
    });

    it('should have ADMIN = "/admin"', () => {
      expect(ROUTES.ADMIN).toBe('/admin');
    });

    it('should have WAITER = "/waiter"', () => {
      expect(ROUTES.WAITER).toBe('/waiter');
    });

    it('should have CHEF = "/chef"', () => {
      expect(ROUTES.CHEF).toBe('/chef');
    });
  });

  describe('ROLE_ROUTES', () => {
    it('should map admin to "/admin"', () => {
      expect(ROLE_ROUTES['admin']).toBe('/admin');
    });

    it('should map waiter to "/waiter"', () => {
      expect(ROLE_ROUTES['waiter']).toBe('/waiter');
    });

    it('should map chef to "/chef"', () => {
      expect(ROLE_ROUTES['chef']).toBe('/chef');
    });
  });

  describe('STORAGE_KEYS', () => {
    it('should have ACCESS_TOKEN', () => {
      expect(STORAGE_KEYS.ACCESS_TOKEN).toBe('access_token');
    });

    it('should have REFRESH_TOKEN', () => {
      expect(STORAGE_KEYS.REFRESH_TOKEN).toBe('refresh_token');
    });

    it('should have USER', () => {
      expect(STORAGE_KEYS.USER).toBe('user');
    });
  });

  describe('API_ENDPOINTS', () => {
    it('should have AUTH section with LOGIN, LOGOUT, REFRESH, ME', () => {
      expect(API_ENDPOINTS.AUTH.LOGIN).toBe('/auth/login');
      expect(API_ENDPOINTS.AUTH.LOGOUT).toBe('/auth/logout');
      expect(API_ENDPOINTS.AUTH.REFRESH).toBe('/auth/refresh');
      expect(API_ENDPOINTS.AUTH.ME).toBe('/auth/me');
    });

    it('should have MENU section with LIST and BY_ID function', () => {
      expect(API_ENDPOINTS.MENU.LIST).toBe('/menu');
      expect(typeof API_ENDPOINTS.MENU.BY_ID).toBe('function');
    });

    it('should return correct path from MENU.BY_ID(5)', () => {
      expect(API_ENDPOINTS.MENU.BY_ID(5)).toBe('/menu/5');
    });

    it('should have ORDERS section with LIST and BY_ID function', () => {
      expect(API_ENDPOINTS.ORDERS.LIST).toBe('/orders');
      expect(typeof API_ENDPOINTS.ORDERS.BY_ID).toBe('function');
    });

    it('ORDERS.BY_ID helyes path-ot ad', () => {
      expect(API_ENDPOINTS.ORDERS.BY_ID(12)).toBe('/orders/12');
    });

    it('should have TABLES section with LIST and BY_ID function', () => {
      expect(API_ENDPOINTS.TABLES.LIST).toBe('/tables');
      expect(typeof API_ENDPOINTS.TABLES.BY_ID).toBe('function');
    });

    it('TABLES.BY_ID helyes path-ot ad', () => {
      expect(API_ENDPOINTS.TABLES.BY_ID(7)).toBe('/tables/7');
    });
  });

  describe('HTTP_STATUS', () => {
    it('should have OK = 200', () => {
      expect(HTTP_STATUS.OK).toBe(200);
    });

    it('should have CREATED = 201', () => {
      expect(HTTP_STATUS.CREATED).toBe(201);
    });

    it('should have NO_CONTENT = 204', () => {
      expect(HTTP_STATUS.NO_CONTENT).toBe(204);
    });

    it('should have BAD_REQUEST = 400', () => {
      expect(HTTP_STATUS.BAD_REQUEST).toBe(400);
    });

    it('should have UNAUTHORIZED = 401', () => {
      expect(HTTP_STATUS.UNAUTHORIZED).toBe(401);
    });

    it('should have FORBIDDEN = 403', () => {
      expect(HTTP_STATUS.FORBIDDEN).toBe(403);
    });

    it('should have NOT_FOUND = 404', () => {
      expect(HTTP_STATUS.NOT_FOUND).toBe(404);
    });

    it('should have INTERNAL_SERVER_ERROR = 500', () => {
      expect(HTTP_STATUS.INTERNAL_SERVER_ERROR).toBe(500);
    });
  });

  describe('REQUEST_TIMEOUT', () => {
    it('should be 30000', () => {
      expect(REQUEST_TIMEOUT).toBe(30000);
    });
  });
});
