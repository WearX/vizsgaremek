import React from 'react';
import { render } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { ToastProvider } from '../context/ToastContext';

const defaultAuthValue = {
  user: null,
  loading: false,
  isAuthenticated: false,
  login: vi.fn(),
  logout: vi.fn(),
  hasRole: vi.fn(() => false),
  getUserRole: vi.fn(() => null),
};

export function renderWithProviders(
  ui,
  { authValue = {}, route = '/', ...renderOptions } = {}
) {
  window.history.pushState({}, 'Test page', route);

  const mergedAuth = { ...defaultAuthValue, ...authValue };

  function Wrapper({ children }) {
    return (
      <AuthContext.Provider value={mergedAuth}>
        <ToastProvider>
          <BrowserRouter>{children}</BrowserRouter>
        </ToastProvider>
      </AuthContext.Provider>
    );
  }

  return {
    ...render(ui, { wrapper: Wrapper, ...renderOptions }),
    authValue: mergedAuth,
  };
}

export function createMockAuthValue(overrides = {}) {
  return { ...defaultAuthValue, ...overrides };
}
