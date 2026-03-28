import React from 'react';
import { screen } from '@testing-library/react';
import { renderWithProviders } from '../../test/utils';
import ProtectedRoute from '../ProtectedRoute';

describe('ProtectedRoute', () => {
  it('when loading=true, shows loading spinner', () => {
    renderWithProviders(
      <ProtectedRoute allowedRoles={['admin']}>
        <div>Protected Content</div>
      </ProtectedRoute>,
      { authValue: { loading: true, isAuthenticated: false } }
    );

    expect(screen.getByText('Betöltés...')).toBeInTheDocument();
    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
  });

  it('when not authenticated, redirects to /login', () => {
    renderWithProviders(
      <ProtectedRoute allowedRoles={['admin']}>
        <div>Protected Content</div>
      </ProtectedRoute>,
      {
        authValue: { loading: false, isAuthenticated: false },
        route: '/admin',
      }
    );

    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
    // Navigate to /login means the current location should now be /login
    expect(window.location.pathname).toBe('/login');
  });

  it('when authenticated but wrong role, redirects to /unauthorized', () => {
    renderWithProviders(
      <ProtectedRoute allowedRoles={['admin']}>
        <div>Protected Content</div>
      </ProtectedRoute>,
      {
        authValue: {
          loading: false,
          isAuthenticated: true,
          hasRole: vi.fn(() => false),
        },
        route: '/admin',
      }
    );

    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
    expect(window.location.pathname).toBe('/unauthorized');
  });

  it('when authenticated with correct role, renders children', () => {
    renderWithProviders(
      <ProtectedRoute allowedRoles={['admin']}>
        <div>Protected Content</div>
      </ProtectedRoute>,
      {
        authValue: {
          loading: false,
          isAuthenticated: true,
          hasRole: vi.fn(() => true),
        },
      }
    );

    expect(screen.getByText('Protected Content')).toBeInTheDocument();
  });
});
