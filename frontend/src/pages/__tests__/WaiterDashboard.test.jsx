import { vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import WaiterDashboard from '../WaiterDashboard.jsx';
import { renderWithProviders } from '../../test/utils.jsx';

vi.mock('../../services/orderService', () => ({
  getOrders: vi.fn(),
  createOrderFromCart: vi.fn(),
  updateOrderStatus: vi.fn(),
}));

vi.mock('../../services/tableService', () => ({
  getAllTables: vi.fn(),
  updateTableStatus: vi.fn(),
}));

vi.mock('../../services/menuService', () => ({
  getAllMenu: vi.fn(),
}));

vi.mock('../../services/cartService', () => ({
  createCart: vi.fn(),
  addItemToCart: vi.fn(),
  getCartContent: vi.fn(),
  removeItemFromCart: vi.fn(),
  updateCartItem: vi.fn(),
}));

vi.mock('../../services/billService', () => ({
  createBill: vi.fn(),
  payBill: vi.fn(),
}));

vi.mock('../../hooks/useSocket', () => ({
  useSocket: vi.fn(),
}));

const { getOrders, updateOrderStatus } = await import('../../services/orderService');
const { getAllTables, updateTableStatus } = await import('../../services/tableService');
const { getAllMenu } = await import('../../services/menuService');
const { createCart, addItemToCart } = await import('../../services/cartService');
const { createBill, payBill } = await import('../../services/billService');

const mockAuthValue = {
  user: { id: 1, full_name: 'Waiter User', role: 'waiter' },
  loading: false,
  isAuthenticated: true,
  login: vi.fn(),
  logout: vi.fn(),
  hasRole: vi.fn(() => true),
  getUserRole: vi.fn(() => 'waiter'),
};

const mockTables = [
  { id: 1, table_number: 1, capacity: 4, status: 'available', type: 'table', x_pos: 40, y_pos: 40, width: 80, height: 80 },
  { id: 2, table_number: 2, capacity: 2, status: 'occupied', type: 'table', x_pos: 160, y_pos: 40, width: 80, height: 80 },
];

const mockOrders = [
  { id: 1, table_id: 2, table_number: 2, waiter_id: 1, status: 'pending', items: [{ name: 'Pizza' }], ordered_at: '2025-01-01T12:00:00' },
];

const mockMenu = [
  { id: 1, name: 'Pizza', price: 2600, category_id: 1, category_name: 'pizza', available: true },
];

describe('WaiterDashboard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('shows loading initially', () => {
    getAllTables.mockReturnValue(new Promise(() => {}));
    getOrders.mockReturnValue(new Promise(() => {}));
    getAllMenu.mockReturnValue(new Promise(() => {}));
    renderWithProviders(<WaiterDashboard />, { authValue: mockAuthValue });

    expect(screen.getByText('Adatok betöltése...')).toBeInTheDocument();
  });

  it('after data loads, renders table grid and menu', async () => {
    getAllTables.mockResolvedValue(mockTables);
    getOrders.mockResolvedValue(mockOrders);
    getAllMenu.mockResolvedValue(mockMenu);
    renderWithProviders(<WaiterDashboard />, { authValue: mockAuthValue });

    await waitFor(() => {
      expect(screen.getByText('Étterem Térkép')).toBeInTheDocument();
    });

    // Table numbers should be visible on the floor plan (may appear in multiple places)
    expect(screen.getAllByText('1').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('2').length).toBeGreaterThanOrEqual(1);
  });

  it('shows tables with correct status indicators', async () => {
    getAllTables.mockResolvedValue(mockTables);
    getOrders.mockResolvedValue(mockOrders);
    getAllMenu.mockResolvedValue(mockMenu);
    renderWithProviders(<WaiterDashboard />, { authValue: mockAuthValue });

    await waitFor(() => {
      expect(screen.getByText('Étterem Térkép')).toBeInTheDocument();
    });

    // Status indicators should be visible (legend + table labels may duplicate text)
    expect(screen.getAllByText('Szabad').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Foglalt').length).toBeGreaterThanOrEqual(1);
    // "Foglalva" appears only in the legend (no reserved table in mock data)
    expect(screen.getByText('Foglalva')).toBeInTheDocument();
  });

  it('shows error state when fetch fails', async () => {
    getAllTables.mockResolvedValue(mockTables);
    getAllMenu.mockRejectedValue(new Error('Network error'));
    getOrders.mockResolvedValue(mockOrders);
    renderWithProviders(<WaiterDashboard />, { authValue: mockAuthValue });

    await waitFor(() => {
      expect(screen.getByText('Nem sikerült betölteni az adatokat')).toBeInTheDocument();
    });

    expect(screen.getByText('Újrapróbálás')).toBeInTheDocument();
  });

  it('shows quick stats after data loads', async () => {
    getAllTables.mockResolvedValue(mockTables);
    getOrders.mockResolvedValue(mockOrders);
    getAllMenu.mockResolvedValue(mockMenu);
    renderWithProviders(<WaiterDashboard />, { authValue: mockAuthValue });

    await waitFor(() => {
      expect(screen.getByText('Asztalok')).toBeInTheDocument();
    });

    expect(screen.getByText('Aktív rendelések')).toBeInTheDocument();
  });

  it('shows action buttons', async () => {
    getAllTables.mockResolvedValue(mockTables);
    getOrders.mockResolvedValue(mockOrders);
    getAllMenu.mockResolvedValue(mockMenu);
    renderWithProviders(<WaiterDashboard />, { authValue: mockAuthValue });

    await waitFor(() => {
      expect(screen.getByText('Műveletek')).toBeInTheDocument();
    });

    expect(screen.getByText('Új rendelés felvétele')).toBeInTheDocument();
    expect(screen.getByText('Menü megtekintése')).toBeInTheDocument();
    expect(screen.getByText('Számla kiállítása')).toBeInTheDocument();
    expect(screen.getByText('Asztal foglalása')).toBeInTheDocument();
  });

  it('shows active orders section', async () => {
    getAllTables.mockResolvedValue(mockTables);
    getOrders.mockResolvedValue(mockOrders);
    getAllMenu.mockResolvedValue(mockMenu);
    renderWithProviders(<WaiterDashboard />, { authValue: mockAuthValue });

    await waitFor(() => {
      expect(screen.getByText('Aktív Rendelések')).toBeInTheDocument();
    });
  });

  it('displays user name in header', async () => {
    getAllTables.mockResolvedValue(mockTables);
    getOrders.mockResolvedValue(mockOrders);
    getAllMenu.mockResolvedValue(mockMenu);
    renderWithProviders(<WaiterDashboard />, { authValue: mockAuthValue });

    await waitFor(() => {
      expect(screen.getByText('Waiter User')).toBeInTheDocument();
    });

    expect(screen.getByText('Kilépés')).toBeInTheDocument();
  });

  it('clicking a table selects it and shows selection info', async () => {
    const user = userEvent.setup();
    getAllTables.mockResolvedValue(mockTables);
    getOrders.mockResolvedValue(mockOrders);
    getAllMenu.mockResolvedValue(mockMenu);
    renderWithProviders(<WaiterDashboard />, { authValue: mockAuthValue });

    await waitFor(() => {
      expect(screen.getByText('Étterem Térkép')).toBeInTheDocument();
    });

    // Click on first table (table_number 1)
    const tableButtons = screen.getAllByRole('button');
    const table1Button = tableButtons.find(btn => btn.textContent.includes('1') && btn.textContent.includes('fő'));
    if (table1Button) {
      await user.click(table1Button);
      await waitFor(() => {
        expect(screen.getByText('Kiválasztva:')).toBeInTheDocument();
      });
    }
  });

  it('clicking Menü megtekintése opens the menu modal', async () => {
    const user = userEvent.setup();
    getAllTables.mockResolvedValue(mockTables);
    getOrders.mockResolvedValue(mockOrders);
    getAllMenu.mockResolvedValue(mockMenu);
    renderWithProviders(<WaiterDashboard />, { authValue: mockAuthValue });

    await waitFor(() => {
      expect(screen.getByText('Menü megtekintése')).toBeInTheDocument();
    });

    await user.click(screen.getByText('Menü megtekintése'));

    // Menu modal should show with items
    await waitFor(() => {
      expect(screen.getByText('Elérhető')).toBeInTheDocument();
    });
  });

  it('shows active order with status label', async () => {
    const readyOrder = {
      id: 5, table_id: 2, table_number: 2, waiter_id: 1,
      status: 'ready', items: [{ name: 'Pasta' }],
      ordered_at: '2025-01-01T12:00:00',
    };
    getAllTables.mockResolvedValue(mockTables);
    getOrders.mockResolvedValue([readyOrder]);
    getAllMenu.mockResolvedValue(mockMenu);
    renderWithProviders(<WaiterDashboard />, { authValue: mockAuthValue });

    await waitFor(() => {
      expect(screen.getByText('Aktív Rendelések')).toBeInTheDocument();
    });

    // Ready orders show "Kiszolgálva" button
    await waitFor(() => {
      expect(screen.getByText('Kiszolgálva')).toBeInTheDocument();
    });
  });

  it('clicking Kiszolgálva marks order as served', async () => {
    const user = userEvent.setup();
    const readyOrder = {
      id: 5, table_id: 2, table_number: 2, waiter_id: 1,
      status: 'ready', items: [{ name: 'Pasta' }],
      ordered_at: '2025-01-01T12:00:00',
    };
    getAllTables.mockResolvedValue(mockTables);
    getOrders.mockResolvedValue([readyOrder]);
    getAllMenu.mockResolvedValue(mockMenu);
    updateOrderStatus.mockResolvedValue({});
    renderWithProviders(<WaiterDashboard />, { authValue: mockAuthValue });

    await waitFor(() => {
      expect(screen.getByText('Kiszolgálva')).toBeInTheDocument();
    });

    // After clicking, the data will be refreshed
    getOrders.mockResolvedValue([]);
    getAllTables.mockResolvedValue(mockTables);

    await user.click(screen.getByText('Kiszolgálva'));

    await waitFor(() => {
      expect(updateOrderStatus).toHaveBeenCalledWith(5, 'served');
    });
  });

  it('shows Nincs aktív rendelés when no active orders exist', async () => {
    getAllTables.mockResolvedValue(mockTables);
    getOrders.mockResolvedValue([]);
    getAllMenu.mockResolvedValue(mockMenu);
    renderWithProviders(<WaiterDashboard />, { authValue: mockAuthValue });

    await waitFor(() => {
      expect(screen.getByText('Nincs aktív rendelés')).toBeInTheDocument();
    });
  });

  it('clicking Asztal foglalása reserves selected table', async () => {
    const user = userEvent.setup();
    getAllTables.mockResolvedValue(mockTables);
    getOrders.mockResolvedValue([]);
    getAllMenu.mockResolvedValue(mockMenu);
    updateTableStatus.mockResolvedValue({});
    renderWithProviders(<WaiterDashboard />, { authValue: mockAuthValue });

    await waitFor(() => {
      expect(screen.getByText('Étterem Térkép')).toBeInTheDocument();
    });

    // Click on the available table (table 1)
    const tableButtons = screen.getAllByRole('button');
    const table1Button = tableButtons.find(btn => btn.textContent.includes('1') && btn.textContent.includes('4 fő'));
    if (table1Button) {
      await user.click(table1Button);

      await waitFor(() => {
        expect(screen.getByText('Kiválasztva:')).toBeInTheDocument();
      });

      // Now reserve it
      getAllTables.mockResolvedValue(mockTables.map(t => t.id === 1 ? { ...t, status: 'reserved' } : t));
      getOrders.mockResolvedValue([]);

      await user.click(screen.getByText('Asztal foglalása'));

      await waitFor(() => {
        expect(updateTableStatus).toHaveBeenCalledWith(1, 'reserved');
      });
    }
  });

  it('clicking Új rendelés felvétele opens order modal for selected table', async () => {
    const user = userEvent.setup();
    getAllTables.mockResolvedValue(mockTables);
    getOrders.mockResolvedValue([]);
    getAllMenu.mockResolvedValue(mockMenu);
    createCart.mockResolvedValue({ id: 100 });
    renderWithProviders(<WaiterDashboard />, { authValue: mockAuthValue });

    await waitFor(() => {
      expect(screen.getByText('Étterem Térkép')).toBeInTheDocument();
    });

    // Click on the available table (table 1)
    const tableButtons = screen.getAllByRole('button');
    const table1Button = tableButtons.find(btn => btn.textContent.includes('1') && btn.textContent.includes('4 fő'));
    if (table1Button) {
      await user.click(table1Button);

      await waitFor(() => {
        expect(screen.getByText('Kiválasztva:')).toBeInTheDocument();
      });

      await user.click(screen.getByText('Új rendelés felvétele'));

      // Order modal should appear with empty cart
      await waitFor(() => {
        expect(screen.getByText('A kosár üres')).toBeInTheDocument();
      });
    }
  });

  it('shows Nem elérhető in legend', async () => {
    getAllTables.mockResolvedValue(mockTables);
    getOrders.mockResolvedValue(mockOrders);
    getAllMenu.mockResolvedValue(mockMenu);
    renderWithProviders(<WaiterDashboard />, { authValue: mockAuthValue });

    await waitFor(() => {
      expect(screen.getByText('Nem elérhető')).toBeInTheDocument();
    });
  });

  it('Asztal foglalasa ha nincs kivalasztott asztal -> nem hivja a service-t', async () => {
    const user = userEvent.setup();
    getAllTables.mockResolvedValue(mockTables);
    getOrders.mockResolvedValue([]);
    getAllMenu.mockResolvedValue(mockMenu);
    renderWithProviders(<WaiterDashboard />, { authValue: mockAuthValue });

    await waitFor(() => expect(screen.getByText('Asztal foglalása')).toBeInTheDocument());
    await user.click(screen.getByText('Asztal foglalása'));

    // ha nincs kivalasztott asztal, updateTableStatus nem hivodik
    expect(updateTableStatus).not.toHaveBeenCalled();
  });

  it('Szamla kiallitasa: ha nincs kivalasztott asztal, nem nyit modal-t', async () => {
    const user = userEvent.setup();
    getAllTables.mockResolvedValue(mockTables);
    getOrders.mockResolvedValue([]);
    getAllMenu.mockResolvedValue(mockMenu);
    renderWithProviders(<WaiterDashboard />, { authValue: mockAuthValue });

    await waitFor(() => expect(screen.getByText('Számla kiállítása')).toBeInTheDocument());
    await user.click(screen.getByText('Számla kiállítása'));

    expect(createBill).not.toHaveBeenCalled();
  });

  it('Uj rendeles: ha nincs kivalasztott asztal, nem hoz letre kosarat', async () => {
    const user = userEvent.setup();
    getAllTables.mockResolvedValue(mockTables);
    getOrders.mockResolvedValue([]);
    getAllMenu.mockResolvedValue(mockMenu);
    renderWithProviders(<WaiterDashboard />, { authValue: mockAuthValue });

    await waitFor(() => expect(screen.getByText('Új rendelés felvétele')).toBeInTheDocument());
    await user.click(screen.getByText('Új rendelés felvétele'));

    expect(createCart).not.toHaveBeenCalled();
  });

  it('updateOrderStatus hiba -> toast', async () => {
    const user = userEvent.setup();
    const readyOrder = {
      id: 5, table_id: 2, table_number: 2, waiter_id: 1,
      status: 'ready', items: [{ name: 'Pasta' }],
      ordered_at: '2025-01-01T12:00:00',
    };
    getAllTables.mockResolvedValue(mockTables);
    getOrders.mockResolvedValue([readyOrder]);
    getAllMenu.mockResolvedValue(mockMenu);
    updateOrderStatus.mockRejectedValue(new Error('fail'));
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    renderWithProviders(<WaiterDashboard />, { authValue: mockAuthValue });
    await waitFor(() => expect(screen.getByText('Kiszolgálva')).toBeInTheDocument());
    await user.click(screen.getByText('Kiszolgálva'));

    await waitFor(() => {
      expect(screen.getByText('Nem sikerült kiszolgálni a rendelést.')).toBeInTheDocument();
    });
    errSpy.mockRestore();
  });

  it('Kilepes logoutot es navigaciot hiv', async () => {
    const user = userEvent.setup();
    const logoutMock = vi.fn().mockResolvedValue(undefined);
    const auth = { ...mockAuthValue, logout: logoutMock };
    getAllTables.mockResolvedValue(mockTables);
    getOrders.mockResolvedValue([]);
    getAllMenu.mockResolvedValue(mockMenu);
    renderWithProviders(<WaiterDashboard />, { authValue: auth });

    await waitFor(() => expect(screen.getByText('Kilépés')).toBeInTheDocument());
    await user.click(screen.getByText('Kilépés'));

    await waitFor(() => expect(logoutMock).toHaveBeenCalled());
  });

  it('createCart hiba -> toast a modal megnyitasakor', async () => {
    const user = userEvent.setup();
    getAllTables.mockResolvedValue(mockTables);
    getOrders.mockResolvedValue([]);
    getAllMenu.mockResolvedValue(mockMenu);
    createCart.mockRejectedValue(new Error('fail'));
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    renderWithProviders(<WaiterDashboard />, { authValue: mockAuthValue });
    await waitFor(() => expect(screen.getByText('Étterem Térkép')).toBeInTheDocument());

    // select table first
    const tableButtons = screen.getAllByRole('button');
    const table1 = tableButtons.find(btn => btn.textContent.includes('1') && btn.textContent.includes('4 fő'));
    await user.click(table1);
    await waitFor(() => expect(screen.getByText('Kiválasztva:')).toBeInTheDocument());

    await user.click(screen.getByText('Új rendelés felvétele'));

    await waitFor(() => {
      expect(screen.getByText('Nem sikerült létrehozni a kosarat.')).toBeInTheDocument();
    });
    errSpy.mockRestore();
  });

  it('Asztal foglalasa sikeres es toast', async () => {
    const user = userEvent.setup();
    getAllTables.mockResolvedValue(mockTables);
    getOrders.mockResolvedValue([]);
    getAllMenu.mockResolvedValue(mockMenu);
    updateTableStatus.mockResolvedValue({});

    renderWithProviders(<WaiterDashboard />, { authValue: mockAuthValue });
    await waitFor(() => expect(screen.getByText('Étterem Térkép')).toBeInTheDocument());

    const tableButtons = screen.getAllByRole('button');
    const table1 = tableButtons.find(btn => btn.textContent.includes('1') && btn.textContent.includes('4 fő'));
    await user.click(table1);
    await waitFor(() => expect(screen.getByText('Kiválasztva:')).toBeInTheDocument());

    await user.click(screen.getByText('Asztal foglalása'));
    await waitFor(() => {
      expect(updateTableStatus).toHaveBeenCalledWith(1, 'reserved');
    });
  });

  it('Foglalt asztalt nem lehet ujra foglalni (nem hivja a service-t)', async () => {
    const user = userEvent.setup();
    getAllTables.mockResolvedValue(mockTables);
    getOrders.mockResolvedValue([]);
    getAllMenu.mockResolvedValue(mockMenu);
    renderWithProviders(<WaiterDashboard />, { authValue: mockAuthValue });

    await waitFor(() => expect(screen.getByText('Étterem Térkép')).toBeInTheDocument());

    // Occupied asztal (2) kivalasztasa
    const tableButtons = screen.getAllByRole('button');
    const table2 = tableButtons.find(btn => btn.textContent.includes('2') && btn.textContent.includes('2 fő'));
    await user.click(table2);
    await waitFor(() => expect(screen.getByText('Kiválasztva:')).toBeInTheDocument());

    await user.click(screen.getByText('Asztal foglalása'));

    // foglalt asztalnal updateTableStatus NEM hivodik
    expect(updateTableStatus).not.toHaveBeenCalled();
  });
});
