import { vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import StatisticsView from '../StatisticsView.jsx';
import { renderWithProviders } from '../../../test/utils.jsx';

vi.mock('../../../services/statsService', () => ({
  getDailyStats: vi.fn(),
  getWeeklyStats: vi.fn(),
  getPopularItems: vi.fn(),
}));

vi.mock('../../../services/employeeService', () => ({
  getAllEmployees: vi.fn(),
}));

const { getDailyStats, getWeeklyStats, getPopularItems } =
  await import('../../../services/statsService');
const { getAllEmployees } = await import('../../../services/employeeService');

const mockDailyStats = {
  total_revenue: 125000,
  total_orders: 42,
  revenue_change: 5.2,
  orders_change: -2.1,
};

const mockWeeklyStats = {
  daily_stats: [
    { total_orders: 10, total_revenue: 30000 },
    { total_orders: 15, total_revenue: 45000 },
    { total_orders: 20, total_revenue: 60000 },
    { total_orders: 12, total_revenue: 36000 },
    { total_orders: 25, total_revenue: 75000 },
    { total_orders: 30, total_revenue: 90000 },
    { total_orders: 18, total_revenue: 54000 },
  ],
};

const mockPopularItems = [
  { name: 'Margherita', total_orders: 25, total_revenue: 65000 },
];

const mockEmployees = [
  { id: 1, is_active: true },
  { id: 2, is_active: true },
];

function setupMocks() {
  getDailyStats.mockResolvedValue(mockDailyStats);
  getWeeklyStats.mockResolvedValue(mockWeeklyStats);
  getPopularItems.mockResolvedValue(mockPopularItems);
  getAllEmployees.mockResolvedValue(mockEmployees);
}

describe('StatisticsView', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers({ shouldAdvanceTime: true });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows loading spinner initially', () => {
    getDailyStats.mockReturnValue(new Promise(() => {}));
    getWeeklyStats.mockReturnValue(new Promise(() => {}));
    getPopularItems.mockReturnValue(new Promise(() => {}));
    getAllEmployees.mockReturnValue(new Promise(() => {}));

    renderWithProviders(<StatisticsView />);
    expect(screen.getByText('Statisztikák betöltése...')).toBeInTheDocument();
  });

  it('after data loads, shows stat cards', async () => {
    setupMocks();
    renderWithProviders(<StatisticsView />);

    await waitFor(() => {
      expect(screen.getByText('Napi bevétel')).toBeInTheDocument();
    });

    expect(screen.getByText('Napi rendelések')).toBeInTheDocument();
    expect(screen.getByText('Átlagos rendelés')).toBeInTheDocument();
    expect(screen.getByText('Aktív személyzet')).toBeInTheDocument();

    // Check values
    expect(screen.getByText('125 000 Ft')).toBeInTheDocument();
    expect(screen.getByText('42')).toBeInTheDocument();
    expect(screen.getByText('2 fő')).toBeInTheDocument();
  });

  it('shows weekly charts section', async () => {
    setupMocks();
    renderWithProviders(<StatisticsView />);

    await waitFor(() => {
      expect(screen.getByText('Heti rendelések')).toBeInTheDocument();
    });

    expect(screen.getByText('Heti bevétel')).toBeInTheDocument();
  });

  it('shows top items section', async () => {
    setupMocks();
    renderWithProviders(<StatisticsView />);

    await waitFor(() => {
      expect(screen.getByText('Top ételek')).toBeInTheDocument();
    });

    expect(screen.getByText('Margherita')).toBeInTheDocument();
    expect(screen.getByText('65 000 Ft')).toBeInTheDocument();
  });

  it('shows error state on API failure with retry button', async () => {
    getDailyStats.mockRejectedValue(new Error('Network error'));
    getWeeklyStats.mockRejectedValue(new Error('Network error'));
    getPopularItems.mockRejectedValue(new Error('Network error'));
    getAllEmployees.mockRejectedValue(new Error('Network error'));

    renderWithProviders(<StatisticsView />);

    await waitFor(() => {
      expect(screen.getByText('Nem sikerült betölteni a statisztikákat')).toBeInTheDocument();
    });

    const retryButton = screen.getByText('Újrapróbálás');
    expect(retryButton).toBeInTheDocument();

    // Click retry
    setupMocks();
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    await user.click(retryButton);

    await waitFor(() => {
      expect(screen.getByText('Napi bevétel')).toBeInTheDocument();
    });
  });

  it('30 masodpercenkent automatikusan frissit (refreshStatistics)', async () => {
    setupMocks();
    renderWithProviders(<StatisticsView />);

    await waitFor(() => {
      expect(screen.getByText('Napi bevétel')).toBeInTheDocument();
    });

    expect(getDailyStats).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(30_000);

    await waitFor(() => {
      expect(getDailyStats).toHaveBeenCalledTimes(2);
    });
  });

  it('refresh hiba eseten csak logol, nem dob hibat a UI-ra', async () => {
    setupMocks();
    renderWithProviders(<StatisticsView />);

    await waitFor(() => {
      expect(screen.getByText('Napi bevétel')).toBeInTheDocument();
    });

    getDailyStats.mockRejectedValueOnce(new Error('network'));
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    vi.advanceTimersByTime(30_000);

    await waitFor(() => {
      expect(errSpy).toHaveBeenCalled();
    });

    expect(screen.getByText('Napi bevétel')).toBeInTheDocument();
    errSpy.mockRestore();
  });
});
