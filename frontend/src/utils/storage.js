import { STORAGE_KEYS } from '../config/constants';

class StorageService {
  constructor() {
    this.storage = sessionStorage; // Use sessionStorage for security
  }

  // Token management
  setToken(token) {
    if (!token) return;
    this.storage.setItem(STORAGE_KEYS.ACCESS_TOKEN, token);
  }

  getToken() {
    return this.storage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
  }

  removeToken() {
    this.storage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
  }

  // User data management
  setUser(user) {
    if (!user) return;
    this.storage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
  }

  getUser() {
    const user = this.storage.getItem(STORAGE_KEYS.USER);
    try {
      return user ? JSON.parse(user) : null;
    } catch (error) {
      console.error('Failed to parse user data:', error);
      return null;
    }
  }

  removeUser() {
    this.storage.removeItem(STORAGE_KEYS.USER);
  }

  // Clear all auth data
  clearAuth() {
    this.removeToken();
    this.removeUser();
  }

  // Check if user is authenticated
  isAuthenticated() {
    return !!this.getToken();
  }

  // Get user role
  getUserRole() {
    const user = this.getUser();
    return user?.role || null;
  }
}

export default new StorageService();
