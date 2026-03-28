import { vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import AdminDashboard from '../AdminDashboard.jsx';
import { renderWithProviders } from '../../test/utils.jsx';

vi.mock('../../components/admin/FloorPlanDesigner', () => ({
  default: () => <div data-testid="floorplan">FloorPlan</div>,
}));

vi.mock('../../components/admin', () => ({
  StatisticsView: () => <div data-testid="statistics">Statistics</div>,
  OrdersView: () => <div data-testid="orders">Orders</div>,
  StaffView: () => <div data-testid="staff">Staff</div>,
}));

const mockAuthValue = {
  user: { full_name: 'Admin User', role: 'admin' },
  loading: false,
  isAuthenticated: true,
  login: vi.fn(),
  logout: vi.fn(),
  hasRole: vi.fn(() => true),
  getUserRole: vi.fn(() => 'admin'),
};

describe('AdminDashboard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders with statistics view by default', () => {
    renderWithProviders(<AdminDashboard />, { authValue: mockAuthValue });

    expect(screen.getByTestId('statistics')).toBeInTheDocument();
  });

  it('navigation items visible (Statisztika, Rendelések, Személyzet, Alaprajz)', () => {
    renderWithProviders(<AdminDashboard />, { authValue: mockAuthValue });

    // 'Statisztika' appears in both nav and page title, so use getAllByText
    expect(screen.getAllByText('Statisztika').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Rendelések').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Személyzet')).toBeInTheDocument();
    expect(screen.getByText('Alaprajz')).toBeInTheDocument();
  });

  it('clicking nav items switches views', async () => {
    const user = userEvent.setup();
    renderWithProviders(<AdminDashboard />, { authValue: mockAuthValue });

    // Default view is statistics
    expect(screen.getByTestId('statistics')).toBeInTheDocument();

    // Click on Rendelések
    await user.click(screen.getByText('Rendelések'));
    expect(screen.getByTestId('orders')).toBeInTheDocument();
    expect(screen.queryByTestId('statistics')).not.toBeInTheDocument();

    // Click on Személyzet
    await user.click(screen.getByText('Személyzet'));
    expect(screen.getByTestId('staff')).toBeInTheDocument();
    expect(screen.queryByTestId('orders')).not.toBeInTheDocument();

    // Click on Alaprajz
    await user.click(screen.getByText('Alaprajz'));
    expect(screen.getByTestId('floorplan')).toBeInTheDocument();
    expect(screen.queryByTestId('staff')).not.toBeInTheDocument();
  });
});
