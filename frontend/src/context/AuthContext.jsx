import React, { createContext, useState, useEffect, useCallback } from 'react';
import authService from '../services/authService';
import { ROLE_ROUTES } from '../config/constants';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const initializeAuth = () => {
      try {
        const currentUser = authService.getCurrentUser();
        const authenticated = authService.isAuthenticated();

        if (authenticated && currentUser) {
          setUser(currentUser);
          setIsAuthenticated(true);
        }
      } catch (error) {
        console.error('Failed to initialize auth:', error);
        authService.logout();
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
  }, []);

  const login = useCallback(async (email, password) => {
    try {
      const { user: userData, token } = await authService.login(email, password);

      setUser(userData);
      setIsAuthenticated(true);

      return {
        success: true,
        user: userData,
        redirectPath: ROLE_ROUTES[userData.role] || '/',
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setUser(null);
      setIsAuthenticated(false);
    }
  }, []);

  const hasRole = useCallback(
    (roles) => {
      if (!user) return false;
      return authService.hasRole(roles);
    },
    [user]
  );

  const getUserRole = useCallback(() => {
    return user?.role || null;
  }, [user]);

  const value = {
    user,
    loading,
    isAuthenticated,
    login,
    logout,
    hasRole,
    getUserRole,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
