import api from './api';

class AuthService {
  async login(email, password) {
    try {
      const response = await api.post('/auth/login', { email, password });
      const { token, user } = response.data;

      sessionStorage.setItem('access_token', token);
      sessionStorage.setItem('user', JSON.stringify(user));

      return { user, token };
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async logout() {
    sessionStorage.removeItem('access_token');
    sessionStorage.removeItem('user');
  }

  getCurrentUser() {
    const user = sessionStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  }

  isAuthenticated() {
    return !!sessionStorage.getItem('access_token');
  }

  getUserRole() {
    const user = this.getCurrentUser();
    return user?.role || null;
  }

  hasRole(roles) {
    const userRole = this.getUserRole();
    if (!userRole) return false;
    if (Array.isArray(roles)) return roles.includes(userRole);
    return userRole === roles;
  }

  handleError(error) {
    if (error.response?.data?.error) {
      return new Error(error.response.data.error);
    }
    return error.message ? error : new Error('Ismeretlen hiba');
  }
}

export default new AuthService();
