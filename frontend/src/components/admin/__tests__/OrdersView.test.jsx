import { vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import OrdersView from '../OrdersView.jsx';
import { renderWithProviders } from '../../../test/utils.jsx';

vi.mock('../../../services/orderService', () => ({
  getOrders: vi.fn(),
}));

vi.mock('../../../hooks/useSocket', () => ({
  useSocket: vi.fn(),
}));

const { getOrders } = await import('../../../services/orderService');

const mockOrders = [
  {
    id: 1,
    table_number: 5,
    items: [{ name: 'Pizza' }],
    waiter_name: 'Anna',
    ordered_at: '2025-01-01T12:00:00',
    total_amount: 3200,
    status: 'pending',
  },
  {
    id: 2,
    table_number: 3,
    items: [{ name: 'Pasta' }],
    waiter_name: 'Béla',
    ordered_at: '2025-01-01T12:30:00',
    total_amount: 2800,
    status: 'served',
  },
];

describe('OrdersView', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('shows loading spinner initially', () => {
    getOrders.mockReturnValue(new Promise(() => {})); // never resolves
    renderWithProviders(<OrdersView />);
    expect(screen.getByText('Rendelések betöltése...')).toBeInTheDocument();
  });

  it('after data loads, renders order table with headers', async () => {
    getOrders.mockResolvedValue(mockOrders);
    renderWithProviders(<OrdersView />);

    await waitFor(() => {
      expect(screen.getByText('Rendelés ID')).toBeInTheDocument();
    });

    expect(screen.getByText('Asztal')).toBeInTheDocument();
    expect(screen.getByText('Tételek')).toBeInTheDocument();
    expect(screen.getByText('Pincér')).toBeInTheDocument();
    expect(screen.getByText('Időpont')).toBeInTheDocument();
    expect(screen.getByText('Összeg')).toBeInTheDocument();
    expect(screen.getByText('Státusz')).toBeInTheDocument();
  });

  it('renders orders with correct data', async () => {
    getOrders.mockResolvedValue(mockOrders);
    renderWithProviders(<OrdersView />);

    await waitFor(() => {
      expect(screen.getByText('#1')).toBeInTheDocument();
    });

    expect(screen.getByText('#2')).toBeInTheDocument();
    expect(screen.getByText('5')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
    expect(screen.getByText('Pizza')).toBeInTheDocument();
    expect(screen.getByText('Pasta')).toBeInTheDocument();
    expect(screen.getByText('Anna')).toBeInTheDocument();
    expect(screen.getByText('Béla')).toBeInTheDocument();
  });

  it('filter dropdown changes visible orders', async () => {
    getOrders.mockResolvedValue(mockOrders);
    const user = userEvent.setup();
    renderWithProviders(<OrdersView />);

    await waitFor(() => {
      expect(screen.getByText('#1')).toBeInTheDocument();
    });

    // Both orders visible initially
    expect(screen.getByText('#1')).toBeInTheDocument();
    expect(screen.getByText('#2')).toBeInTheDocument();

    // Filter to "completed" (served maps to completed)
    const select = screen.getByRole('combobox');
    await user.selectOptions(select, 'completed');

    // Order 2 (served -> completed) should be visible, order 1 (pending -> waiting) should not
    expect(screen.getByText('#2')).toBeInTheDocument();
    expect(screen.queryByText('#1')).not.toBeInTheDocument();
  });

  it('shows error state when API fails, with retry button', async () => {
    getOrders.mockRejectedValue(new Error('Network error'));
    renderWithProviders(<OrdersView />);

    await waitFor(() => {
      expect(screen.getByText('Nem sikerült betölteni a rendeléseket')).toBeInTheDocument();
    });

    const retryButton = screen.getByText('Újrapróbálás');
    expect(retryButton).toBeInTheDocument();

    // Click retry
    getOrders.mockResolvedValue(mockOrders);
    const user = userEvent.setup();
    await user.click(retryButton);

    await waitFor(() => {
      expect(screen.getByText('#1')).toBeInTheDocument();
    });
  });
});
