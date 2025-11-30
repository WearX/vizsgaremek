import api from './api';
import { API_ENDPOINTS } from '../config/constants';
import storageService from '../utils/storage';

class AuthService {
  async login(email, password) {
    try {
      const response = await api.post(API_ENDPOINTS.AUTH.LOGIN, {
        email,
        password,
      });

      const { token, user } = response.data;

      // Store auth data
      storageService.setToken(token);
      storageService.setUser(user);

      return { user, token };
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async logout() {
    try {
      storageService.clearAuth();
    } catch (error) {
      storageService.clearAuth();
      throw this.handleError(error);
    }
  }

  getCurrentUser() {
    return storageService.getUser();
  }

  isAuthenticated() {
    return storageService.isAuthenticated();
  }

  getUserRole() {
    return storageService.getUserRole();
  }

  hasRole(roles) {
    const userRole = this.getUserRole();
    if (!userRole) return false;

    if (Array.isArray(roles)) {
      return roles.includes(userRole);
    }

    return userRole === roles;
  }

  handleError(error) {
    if (error.response?.data?.error) {
      return new Error(error.response.data.error);
    }

    if (error.message) {
      return error;
    }

    return new Error('Ismeretlen hiba');
  }
}

export default new AuthService();
