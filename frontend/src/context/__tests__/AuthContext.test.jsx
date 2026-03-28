import React from 'react';
import { render, screen, act, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import { AuthProvider, AuthContext } from '../AuthContext';

vi.mock('../../services/authService', () => ({
  default: {
    getCurrentUser: vi.fn(() => null),
    isAuthenticated: vi.fn(() => false),
    login: vi.fn(),
    logout: vi.fn(),
    hasRole: vi.fn(),
  },
}));

// Import the mocked service so we can control it per test
import authService from '../../services/authService';

// Test consumer that exposes context values
function TestConsumer() {
  const ctx = React.useContext(AuthContext);
  return (
    <div>
      <span data-testid="user">{ctx.user ? JSON.stringify(ctx.user) : 'null'}</span>
      <span data-testid="loading">{String(ctx.loading)}</span>
      <span data-testid="isAuthenticated">{String(ctx.isAuthenticated)}</span>
      <button data-testid="login" onClick={() => ctx.login('a@b.com', 'pass').then(r => {
        document.querySelector('[data-testid="loginResult"]').textContent = JSON.stringify(r);
      })} />
      <span data-testid="loginResult"></span>
      <button data-testid="logout" onClick={() => ctx.logout()} />
      <button data-testid="hasRole" onClick={() => {
        const r = ctx.hasRole('admin');
        document.querySelector('[data-testid="hasRoleResult"]').textContent = String(r);
      }} />
      <span data-testid="hasRoleResult"></span>
      <button data-testid="getUserRole" onClick={() => {
        const r = ctx.getUserRole();
        document.querySelector('[data-testid="getUserRoleResult"]').textContent = String(r);
      }} />
      <span data-testid="getUserRoleResult"></span>
    </div>
  );
}

function renderProvider() {
  return render(
    <AuthProvider>
      <TestConsumer />
    </AuthProvider>
  );
}

describe('AuthProvider', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    authService.getCurrentUser.mockReturnValue(null);
    authService.isAuthenticated.mockReturnValue(false);
  });

  it('initializes auth state from authService on mount', async () => {
    renderProvider();

    await waitFor(() => {
      expect(screen.getByTestId('loading')).toHaveTextContent('false');
    });

    expect(authService.getCurrentUser).toHaveBeenCalled();
    expect(authService.isAuthenticated).toHaveBeenCalled();
    expect(screen.getByTestId('user')).toHaveTextContent('null');
    expect(screen.getByTestId('isAuthenticated')).toHaveTextContent('false');
  });

  it('sets user state when authService returns authenticated user', async () => {
    const mockUser = { id: 1, name: 'Admin', role: 'admin' };
    authService.isAuthenticated.mockReturnValue(true);
    authService.getCurrentUser.mockReturnValue(mockUser);

    renderProvider();

    await waitFor(() => {
      expect(screen.getByTestId('loading')).toHaveTextContent('false');
    });

    expect(screen.getByTestId('user')).toHaveTextContent(JSON.stringify(mockUser));
    expect(screen.getByTestId('isAuthenticated')).toHaveTextContent('true');
  });

  it('login() on success sets user and returns success with redirectPath', async () => {
    const mockUser = { id: 1, name: 'Admin', role: 'admin' };
    authService.login.mockResolvedValue({ user: mockUser, token: 'tok' });

    renderProvider();

    await waitFor(() => {
      expect(screen.getByTestId('loading')).toHaveTextContent('false');
    });

    await act(async () => {
      screen.getByTestId('login').click();
    });

    await waitFor(() => {
      const result = JSON.parse(screen.getByTestId('loginResult').textContent);
      expect(result.success).toBe(true);
      expect(result.user).toEqual(mockUser);
      expect(result.redirectPath).toBe('/admin');
    });

    expect(screen.getByTestId('user')).toHaveTextContent(JSON.stringify(mockUser));
    expect(screen.getByTestId('isAuthenticated')).toHaveTextContent('true');
  });

  it('login() on failure returns error', async () => {
    authService.login.mockRejectedValue(new Error('Invalid credentials'));

    renderProvider();

    await waitFor(() => {
      expect(screen.getByTestId('loading')).toHaveTextContent('false');
    });

    await act(async () => {
      screen.getByTestId('login').click();
    });

    await waitFor(() => {
      const result = JSON.parse(screen.getByTestId('loginResult').textContent);
      expect(result.success).toBe(false);
      expect(result.error).toBe('Invalid credentials');
    });
  });

  it('logout() calls authService.logout and clears user state', async () => {
    const mockUser = { id: 1, name: 'Admin', role: 'admin' };
    authService.isAuthenticated.mockReturnValue(true);
    authService.getCurrentUser.mockReturnValue(mockUser);
    authService.logout.mockResolvedValue(undefined);

    renderProvider();

    await waitFor(() => {
      expect(screen.getByTestId('user')).toHaveTextContent(JSON.stringify(mockUser));
    });

    await act(async () => {
      screen.getByTestId('logout').click();
    });

    await waitFor(() => {
      expect(screen.getByTestId('user')).toHaveTextContent('null');
      expect(screen.getByTestId('isAuthenticated')).toHaveTextContent('false');
    });

    expect(authService.logout).toHaveBeenCalled();
  });

  it('hasRole() delegates to authService.hasRole when user exists', async () => {
    const mockUser = { id: 1, name: 'Admin', role: 'admin' };
    authService.isAuthenticated.mockReturnValue(true);
    authService.getCurrentUser.mockReturnValue(mockUser);
    authService.hasRole.mockReturnValue(true);

    renderProvider();

    await waitFor(() => {
      expect(screen.getByTestId('user')).toHaveTextContent(JSON.stringify(mockUser));
    });

    await act(async () => {
      screen.getByTestId('hasRole').click();
    });

    expect(authService.hasRole).toHaveBeenCalledWith('admin');
    expect(screen.getByTestId('hasRoleResult')).toHaveTextContent('true');
  });

  it('hasRole() returns false when no user exists', async () => {
    renderProvider();

    await waitFor(() => {
      expect(screen.getByTestId('loading')).toHaveTextContent('false');
    });

    await act(async () => {
      screen.getByTestId('hasRole').click();
    });

    expect(authService.hasRole).not.toHaveBeenCalled();
    expect(screen.getByTestId('hasRoleResult')).toHaveTextContent('false');
  });

  it('getUserRole() returns null when no user', async () => {
    renderProvider();

    await waitFor(() => {
      expect(screen.getByTestId('loading')).toHaveTextContent('false');
    });

    await act(async () => {
      screen.getByTestId('getUserRole').click();
    });

    expect(screen.getByTestId('getUserRoleResult')).toHaveTextContent('null');
  });

  it('getUserRole() returns user.role', async () => {
    const mockUser = { id: 1, name: 'Admin', role: 'admin' };
    authService.isAuthenticated.mockReturnValue(true);
    authService.getCurrentUser.mockReturnValue(mockUser);

    renderProvider();

    await waitFor(() => {
      expect(screen.getByTestId('user')).toHaveTextContent(JSON.stringify(mockUser));
    });

    await act(async () => {
      screen.getByTestId('getUserRole').click();
    });

    expect(screen.getByTestId('getUserRoleResult')).toHaveTextContent('admin');
  });

  it('login ismeretlen role eseten "/" a redirectPath', async () => {
    const mockUser = { id: 1, name: 'X', role: 'guest' };
    authService.login.mockResolvedValue({ user: mockUser, token: 't' });

    renderProvider();

    await waitFor(() => {
      expect(screen.getByTestId('loading')).toHaveTextContent('false');
    });

    await act(async () => {
      screen.getByTestId('login').click();
    });

    await waitFor(() => {
      const result = JSON.parse(screen.getByTestId('loginResult').textContent);
      expect(result.redirectPath).toBe('/');
    });
  });

  it('init hibanal logoutot hiv es biztonsagosan beloadol', async () => {
    authService.getCurrentUser.mockImplementation(() => {
      throw new Error('storage corrupt');
    });
    authService.logout.mockResolvedValue(undefined);
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    renderProvider();

    await waitFor(() => {
      expect(screen.getByTestId('loading')).toHaveTextContent('false');
    });

    expect(authService.logout).toHaveBeenCalled();
    expect(screen.getByTestId('isAuthenticated')).toHaveTextContent('false');
    errSpy.mockRestore();
  });

  it('logout hibanal is kiuriti az user state-t', async () => {
    const mockUser = { id: 1, name: 'Admin', role: 'admin' };
    authService.isAuthenticated.mockReturnValue(true);
    authService.getCurrentUser.mockReturnValue(mockUser);
    authService.logout.mockRejectedValue(new Error('network'));
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    renderProvider();

    await waitFor(() => {
      expect(screen.getByTestId('user')).toHaveTextContent(JSON.stringify(mockUser));
    });

    await act(async () => {
      screen.getByTestId('logout').click();
    });

    await waitFor(() => {
      expect(screen.getByTestId('user')).toHaveTextContent('null');
    });
    errSpy.mockRestore();
  });
});
