import { vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import DashboardLayout from '../DashboardLayout.jsx';
import { renderWithProviders } from '../../test/utils.jsx';

const mockAuthValue = {
  user: { full_name: 'Test User', role: 'admin' },
  loading: false,
  isAuthenticated: true,
  login: vi.fn(),
  logout: vi.fn(),
  hasRole: vi.fn(() => true),
  getUserRole: vi.fn(() => 'admin'),
};

const mockNavItems = [
  {
    id: 'statistics',
    label: 'Statisztika',
    icon: <span data-testid="stat-icon">S</span>,
  },
  {
    id: 'orders',
    label: 'Rendelések',
    icon: <span data-testid="order-icon">O</span>,
  },
];

const defaultProps = {
  title: 'Admin Dashboard',
  subtitle: 'Subtitle',
  location: 'Budapest, V. kerület',
  activeView: 'statistics',
  onViewChange: vi.fn(),
  navItems: mockNavItems,
};

describe('DashboardLayout', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders title and location', () => {
    renderWithProviders(
      <DashboardLayout {...defaultProps}>
        <div>Child content</div>
      </DashboardLayout>,
      { authValue: mockAuthValue }
    );

    expect(screen.getByText('Admin Dashboard')).toBeInTheDocument();
    expect(screen.getByText('Platera - Budapest, V. kerület')).toBeInTheDocument();
  });

  it('renders PLATERA logo text', () => {
    renderWithProviders(
      <DashboardLayout {...defaultProps}>
        <div>Child content</div>
      </DashboardLayout>,
      { authValue: mockAuthValue }
    );

    expect(screen.getByText('PLATERA')).toBeInTheDocument();
  });

  it('renders navigation items when passed', () => {
    renderWithProviders(
      <DashboardLayout {...defaultProps}>
        <div>Child content</div>
      </DashboardLayout>,
      { authValue: mockAuthValue }
    );

    expect(screen.getByText('Statisztika')).toBeInTheDocument();
    expect(screen.getByText('Rendelések')).toBeInTheDocument();
  });

  it('renders user info (name, role)', () => {
    renderWithProviders(
      <DashboardLayout {...defaultProps}>
        <div>Child content</div>
      </DashboardLayout>,
      { authValue: mockAuthValue }
    );

    expect(screen.getByText('Test User')).toBeInTheDocument();
    expect(screen.getByText('Admin')).toBeInTheDocument();
  });

  it('renders logout button', () => {
    renderWithProviders(
      <DashboardLayout {...defaultProps}>
        <div>Child content</div>
      </DashboardLayout>,
      { authValue: mockAuthValue }
    );

    // The logout button contains "Kilépés" text
    expect(screen.getByText('Kilépés')).toBeInTheDocument();
  });

  it('clicking nav items calls onViewChange', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <DashboardLayout {...defaultProps}>
        <div>Child content</div>
      </DashboardLayout>,
      { authValue: mockAuthValue }
    );

    await user.click(screen.getByText('Rendelések'));

    expect(defaultProps.onViewChange).toHaveBeenCalledWith('orders');
  });

  it('sidebar collapses when toggle clicked', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <DashboardLayout {...defaultProps}>
        <div>Child content</div>
      </DashboardLayout>,
      { authValue: mockAuthValue }
    );

    // PLATERA text visible initially
    expect(screen.getByText('PLATERA')).toBeInTheDocument();

    // Click the hamburger/toggle button (first button in sidebar)
    const sidebar = document.querySelector('aside');
    const toggleButton = sidebar.querySelector('button');
    await user.click(toggleButton);

    // PLATERA text should be hidden after collapse
    expect(screen.queryByText('PLATERA')).not.toBeInTheDocument();
  });

  it('renders children content', () => {
    renderWithProviders(
      <DashboardLayout {...defaultProps}>
        <div>Child content here</div>
      </DashboardLayout>,
      { authValue: mockAuthValue }
    );

    expect(screen.getByText('Child content here')).toBeInTheDocument();
  });
});
