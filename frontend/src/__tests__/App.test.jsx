import { vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import { render } from '@testing-library/react';

vi.mock('../pages/HomePage', () => ({
  default: () => <div data-testid="home">Home</div>,
}));

vi.mock('../pages/AdminDashboard', () => ({
  default: () => <div data-testid="admin">Admin</div>,
}));

vi.mock('../pages/WaiterDashboard', () => ({
  default: () => <div data-testid="waiter">Waiter</div>,
}));

vi.mock('../pages/ChefDashboard', () => ({
  default: () => <div data-testid="chef">Chef</div>,
}));

vi.mock('../components', () => ({
  Login: () => <div data-testid="login">Login</div>,
}));

vi.mock('../services/authService', () => ({
  default: {
    getCurrentUser: vi.fn(() => null),
    isAuthenticated: vi.fn(() => false),
    login: vi.fn(),
    logout: vi.fn(),
    hasRole: vi.fn(),
  },
}));

const authService = (await import('../services/authService')).default;

// App has its own Router and AuthProvider, so we render it directly
const { default: App } = await import('../App.jsx');

describe('App', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    authService.getCurrentUser.mockReturnValue(null);
    authService.isAuthenticated.mockReturnValue(false);
  });

  it('renders home page at /', async () => {
    window.history.pushState({}, 'Test page', '/');
    render(<App />);

    await waitFor(() => {
      expect(screen.getByTestId('home')).toBeInTheDocument();
    });
  });

  it('renders login page at /login', async () => {
    window.history.pushState({}, 'Test page', '/login');
    render(<App />);

    await waitFor(() => {
      expect(screen.getByTestId('login')).toBeInTheDocument();
    });
  });

  it('unknown routes redirect to home', async () => {
    window.history.pushState({}, 'Test page', '/some-unknown-route');
    render(<App />);

    await waitFor(() => {
      expect(screen.getByTestId('home')).toBeInTheDocument();
    });
  });

  it('protected routes redirect to login when not authenticated', async () => {
    authService.getCurrentUser.mockReturnValue(null);
    authService.isAuthenticated.mockReturnValue(false);

    window.history.pushState({}, 'Test page', '/admin');
    render(<App />);

    await waitFor(() => {
      expect(screen.getByTestId('login')).toBeInTheDocument();
    });
  });

  it('renders Unauthorized page at /unauthorized', async () => {
    window.history.pushState({}, 'Test page', '/unauthorized');
    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Nincs jogosultságod ehhez az oldalhoz.')).toBeInTheDocument();
    });
  });

  it('authenticated admin can access /admin route', async () => {
    authService.getCurrentUser.mockReturnValue({ id: 1, role: 'admin', name: 'Admin User' });
    authService.isAuthenticated.mockReturnValue(true);
    authService.hasRole.mockImplementation((roles) => {
      if (Array.isArray(roles)) return roles.includes('admin');
      return roles === 'admin';
    });

    window.history.pushState({}, 'Test page', '/admin');
    render(<App />);

    await waitFor(() => {
      expect(screen.getByTestId('admin')).toBeInTheDocument();
    });
  });

  it('authenticated waiter can access /waiter route', async () => {
    authService.getCurrentUser.mockReturnValue({ id: 2, role: 'waiter', name: 'Waiter User' });
    authService.isAuthenticated.mockReturnValue(true);
    authService.hasRole.mockImplementation((roles) => {
      if (Array.isArray(roles)) return roles.includes('waiter');
      return roles === 'waiter';
    });

    window.history.pushState({}, 'Test page', '/waiter');
    render(<App />);

    await waitFor(() => {
      expect(screen.getByTestId('waiter')).toBeInTheDocument();
    });
  });

  it('authenticated chef can access /chef route', async () => {
    authService.getCurrentUser.mockReturnValue({ id: 3, role: 'chef', name: 'Chef User' });
    authService.isAuthenticated.mockReturnValue(true);
    authService.hasRole.mockImplementation((roles) => {
      if (Array.isArray(roles)) return roles.includes('chef');
      return roles === 'chef';
    });

    window.history.pushState({}, 'Test page', '/chef');
    render(<App />);

    await waitFor(() => {
      expect(screen.getByTestId('chef')).toBeInTheDocument();
    });
  });
});
