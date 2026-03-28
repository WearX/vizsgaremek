import { vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ChefDashboard from '../ChefDashboard.jsx';
import { renderWithProviders } from '../../test/utils.jsx';

vi.mock('../../services/orderService', () => ({
  getOrders: vi.fn(),
  updateOrderStatus: vi.fn(),
}));

vi.mock('../../hooks/useSocket', () => ({
  useSocket: vi.fn(),
}));

const { getOrders, updateOrderStatus } = await import('../../services/orderService');

const mockAuthValue = {
  user: { id: 1, full_name: 'Chef User', role: 'chef' },
  loading: false,
  isAuthenticated: true,
  login: vi.fn(),
  logout: vi.fn(),
  hasRole: vi.fn(() => true),
  getUserRole: vi.fn(() => 'chef'),
};

const mockOrders = [
  {
    id: 1,
    table_number: 3,
    status: 'pending',
    items: [{ name: 'Pizza', quantity: 1 }],
    ordered_at: '2025-01-01T12:00:00',
  },
];


describe('ChefDashboard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('shows loading state initially', () => {
    getOrders.mockReturnValue(new Promise(() => {}));
    renderWithProviders(<ChefDashboard />, { authValue: mockAuthValue });

    expect(screen.getByText('Rendelések betöltése...')).toBeInTheDocument();
  });

  it('after data loads, shows kitchen dashboard with order queues', async () => {
    getOrders.mockResolvedValue(mockOrders);

    renderWithProviders(<ChefDashboard />, { authValue: mockAuthValue });

    await waitFor(() => {
      expect(screen.getByText('Várakozó rendelések')).toBeInTheDocument();
    });

    // "Készülő" and "Kész" appear both as stat card titles and order queue headings
    expect(screen.getAllByText('Készülő').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Kész').length).toBeGreaterThanOrEqual(1);
  });

  it('shows statistics cards (Várakozó, Készülő, Kész, Mai kiszolgált)', async () => {
    getOrders.mockResolvedValue(mockOrders);

    renderWithProviders(<ChefDashboard />, { authValue: mockAuthValue });

    await waitFor(() => {
      expect(screen.getByText('Várakozó')).toBeInTheDocument();
    });

    // These appear in both stat cards and order queue sections
    expect(screen.getAllByText('Készülő').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Kész').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Mai kiszolgált')).toBeInTheDocument();

    // One pending order should show "1" in the pending stat
    await waitFor(() => {
      const statCards = document.querySelectorAll('.text-3xl.font-bold');
      const values = Array.from(statCards).map((el) => el.textContent);
      expect(values).toContain('1'); // 1 pending order
    });
  });

  it('shows error state when fetch fails', async () => {
    getOrders.mockRejectedValue(new Error('Network error'));
    renderWithProviders(<ChefDashboard />, { authValue: mockAuthValue });

    await waitFor(() => {
      expect(screen.getByText('Nem sikerült betölteni a rendeléseket')).toBeInTheDocument();
    });

    expect(screen.getByText('Újrapróbálás')).toBeInTheDocument();
  });

  it('shows empty order states when no active orders', async () => {
    getOrders.mockResolvedValue([]);

    renderWithProviders(<ChefDashboard />, { authValue: mockAuthValue });

    await waitFor(() => {
      expect(screen.getByText('Nincs várakozó rendelés')).toBeInTheDocument();
    });

    expect(screen.getByText('Nincs készülő rendelés')).toBeInTheDocument();
    expect(screen.getByText('Nincs kész rendelés')).toBeInTheDocument();
  });

  it('clicking Kezdés starts an order', async () => {
    const user = userEvent.setup();
    const pendingOrder = {
      id: 10,
      table_number: 5,
      status: 'pending',
      items: [{ name: 'Gulyás', quantity: 2 }],
      ordered_at: '2025-01-01T12:00:00',
    };
    getOrders.mockResolvedValue([pendingOrder]);

    updateOrderStatus.mockResolvedValue({});

    renderWithProviders(<ChefDashboard />, { authValue: mockAuthValue });

    await waitFor(() => {
      expect(screen.getByText('Kezdés')).toBeInTheDocument();
    });

    // After clicking, updateOrderStatus will succeed and fetchKitchenData will be called again
    getOrders.mockResolvedValue([{ ...pendingOrder, status: 'preparing' }]);

    await user.click(screen.getByText('Kezdés'));

    await waitFor(() => {
      expect(updateOrderStatus).toHaveBeenCalledWith(10, 'preparing');
    });
  });

  it('clicking Kész on preparing order completes it', async () => {
    const user = userEvent.setup();
    const preparingOrder = {
      id: 20,
      table_number: 7,
      status: 'preparing',
      items: [{ name: 'Steak', quantity: 1 }],
      ordered_at: '2025-01-01T12:00:00',
    };
    getOrders.mockResolvedValue([preparingOrder]);

    updateOrderStatus.mockResolvedValue({});

    renderWithProviders(<ChefDashboard />, { authValue: mockAuthValue });

    // The preparing order queue has a "Kész" button (distinct from the "Kész" heading)
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Kész' })).toBeInTheDocument();
    });

    // After clicking, updateOrderStatus will succeed and fetchKitchenData will be called again
    getOrders.mockResolvedValue([{ ...preparingOrder, status: 'ready' }]);

    await user.click(screen.getByRole('button', { name: 'Kész' }));

    await waitFor(() => {
      expect(updateOrderStatus).toHaveBeenCalledWith(20, 'ready');
    });
  });

  it('shows order items listed per line instead of cramped', async () => {
    const orderWithItems = {
      id: 1, table_number: 3, status: 'pending',
      items: [
        { name: 'Pizza', quantity: 2 },
        { name: 'Gulyásleves', quantity: 1 },
      ],
      ordered_at: '2025-01-01T12:00:00',
    };
    getOrders.mockResolvedValue([orderWithItems]);
    renderWithProviders(<ChefDashboard />, { authValue: mockAuthValue });

    await waitFor(() => {
      expect(screen.getByText(/2x Pizza/)).toBeInTheDocument();
    });
    expect(screen.getByText(/1x Gulyásleves/)).toBeInTheDocument();
  });

  it('displays user name and logout button', async () => {
    getOrders.mockResolvedValue(mockOrders);

    renderWithProviders(<ChefDashboard />, { authValue: mockAuthValue });

    await waitFor(() => {
      expect(screen.getByText('Chef User')).toBeInTheDocument();
    });

    expect(screen.getByText('Kilépés')).toBeInTheDocument();
  });

  it('Kilepes gombra logout es redirect', async () => {
    const user = userEvent.setup();
    const logoutMock = vi.fn().mockResolvedValue(undefined);
    const auth = { ...mockAuthValue, logout: logoutMock };
    getOrders.mockResolvedValue(mockOrders);

    renderWithProviders(<ChefDashboard />, { authValue: auth });

    await waitFor(() => {
      expect(screen.getByText('Kilépés')).toBeInTheDocument();
    });
    await user.click(screen.getByText('Kilépés'));

    await waitFor(() => expect(logoutMock).toHaveBeenCalled());
  });

  it('Kezdes hiba eseten toast uzenet', async () => {
    const user = userEvent.setup();
    const pending = {
      id: 10, table_number: 5, status: 'pending',
      items: [{ name: 'Gulyás', quantity: 2 }],
      ordered_at: '2025-01-01T12:00:00',
    };
    getOrders.mockResolvedValue([pending]);
    updateOrderStatus.mockRejectedValue(new Error('fail'));
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    renderWithProviders(<ChefDashboard />, { authValue: mockAuthValue });

    await waitFor(() => expect(screen.getByText('Kezdés')).toBeInTheDocument());
    await user.click(screen.getByText('Kezdés'));

    await waitFor(() => {
      expect(screen.getByText('Nem sikerült elindítani a rendelést.')).toBeInTheDocument();
    });
    errSpy.mockRestore();
  });

  it('Kesz gombra hiba eseten toast uzenet', async () => {
    const user = userEvent.setup();
    const preparing = {
      id: 20, table_number: 7, status: 'preparing',
      items: [{ name: 'Steak', quantity: 1 }],
      ordered_at: '2025-01-01T12:00:00',
    };
    getOrders.mockResolvedValue([preparing]);
    updateOrderStatus.mockRejectedValue(new Error('fail'));
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    renderWithProviders(<ChefDashboard />, { authValue: mockAuthValue });

    await waitFor(() => expect(screen.getByRole('button', { name: 'Kész' })).toBeInTheDocument());
    await user.click(screen.getByRole('button', { name: 'Kész' }));

    await waitFor(() => {
      expect(screen.getByText('Nem sikerült befejezni a rendelést.')).toBeInTheDocument();
    });
    errSpy.mockRestore();
  });

  it('WebSocket orders:updated esemenynel refreshel', async () => {
    const { useSocket } = await import('../../hooks/useSocket');
    let socketHandlers;
    useSocket.mockImplementation((handlers) => { socketHandlers = handlers; });
    getOrders.mockResolvedValue(mockOrders);

    renderWithProviders(<ChefDashboard />, { authValue: mockAuthValue });
    await waitFor(() => expect(screen.getByText('Várakozó rendelések')).toBeInTheDocument());

    expect(getOrders).toHaveBeenCalledTimes(1);

    // socket esemeny triggerelese
    await socketHandlers['orders:updated']();
    await waitFor(() => expect(getOrders).toHaveBeenCalledTimes(2));
  });

  it('socket refresh hiba eseten csak logol', async () => {
    const { useSocket } = await import('../../hooks/useSocket');
    let socketHandlers;
    useSocket.mockImplementation((handlers) => { socketHandlers = handlers; });
    getOrders.mockResolvedValueOnce(mockOrders).mockRejectedValueOnce(new Error('net'));
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    renderWithProviders(<ChefDashboard />, { authValue: mockAuthValue });
    await waitFor(() => expect(screen.getByText('Várakozó rendelések')).toBeInTheDocument());

    await socketHandlers['orders:updated']();
    await waitFor(() => expect(errSpy).toHaveBeenCalled());
    errSpy.mockRestore();
  });
});
