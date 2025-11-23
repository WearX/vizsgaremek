// API Configuration
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

// User Roles
export const USER_ROLES = {
  ADMIN: 'admin',
  WAITER: 'waiter',
  CHEF: 'chef',
};

// Route Paths
export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  UNAUTHORIZED: '/unauthorized',
  ADMIN: '/admin',
  WAITER: '/waiter',
  CHEF: '/chef',
};

// Role to Route Mapping
export const ROLE_ROUTES = {
  [USER_ROLES.ADMIN]: ROUTES.ADMIN,
  [USER_ROLES.WAITER]: ROUTES.WAITER,
  [USER_ROLES.CHEF]: ROUTES.CHEF,
};

// Storage Keys
export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'access_token',
  REFRESH_TOKEN: 'refresh_token',
  USER: 'user',
};

// API Endpoints
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    LOGOUT: '/auth/logout',
    REFRESH: '/auth/refresh',
    ME: '/auth/me',
  },
  MENU: {
    LIST: '/menu',
    BY_ID: (id) => `/menu/${id}`,
  },
  ORDERS: {
    LIST: '/orders',
    BY_ID: (id) => `/orders/${id}`,
  },
  TABLES: {
    LIST: '/tables',
    BY_ID: (id) => `/tables/${id}`,
  },
};

// HTTP Status Codes
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  INTERNAL_SERVER_ERROR: 500,
};

// Request Timeout
export const REQUEST_TIMEOUT = 30000; // 30 seconds
