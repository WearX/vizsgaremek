import { vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import FloorPlanDesigner from '../FloorPlanDesigner.jsx';
import { renderWithProviders } from '../../../test/utils.jsx';

vi.mock('../../../services/tableService', () => ({
  getAllTables: vi.fn(),
  updateTablePosition: vi.fn(),
  createTable: vi.fn(),
  deleteTable: vi.fn(),
}));

vi.mock('../../../hooks/useSocket', () => ({
  useSocket: vi.fn(),
}));

const { getAllTables, createTable, deleteTable, updateTablePosition } =
  await import('../../../services/tableService');

const mockTables = [
  {
    id: 1,
    table_number: 1,
    capacity: 4,
    x_pos: 100,
    y_pos: 100,
    width: 60,
    height: 60,
    type: 'table',
    status: 'available',
  },
];

describe('FloorPlanDesigner', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('shows loading spinner initially', () => {
    getAllTables.mockReturnValue(new Promise(() => {}));
    renderWithProviders(<FloorPlanDesigner />);

    expect(screen.getByText('Alaprajz szerkesztése')).toBeInTheDocument();
    // The spinner is a div with animate-spin class inside the canvas
    const spinner = document.querySelector('.animate-spin');
    expect(spinner).toBeInTheDocument();
  });

  it('after load, renders tables on the canvas', async () => {
    getAllTables.mockResolvedValue(mockTables);
    renderWithProviders(<FloorPlanDesigner />);

    await waitFor(() => {
      expect(screen.getByText('1')).toBeInTheDocument();
    });

    // Table shows capacity
    expect(screen.getByText('4 fő')).toBeInTheDocument();
  });

  it('"+ Asztal" button creates a new table', async () => {
    getAllTables.mockResolvedValue(mockTables);
    const newTable = {
      id: 2,
      table_number: 2,
      capacity: 4,
      x_pos: 40,
      y_pos: 40,
      width: 80,
      height: 80,
      type: 'table',
      status: 'available',
    };
    createTable.mockResolvedValue(newTable);

    const user = userEvent.setup();
    renderWithProviders(<FloorPlanDesigner />);

    await waitFor(() => {
      expect(screen.getByText('1')).toBeInTheDocument();
    });

    await user.click(screen.getByText('+ Asztal'));

    await waitFor(() => {
      expect(createTable).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'table',
          capacity: 4,
        })
      );
    });

    // New table should appear on canvas
    await waitFor(() => {
      expect(screen.getByText('2')).toBeInTheDocument();
    });
  });

  it('selecting a table shows properties panel', async () => {
    getAllTables.mockResolvedValue(mockTables);
    const user = userEvent.setup();
    renderWithProviders(<FloorPlanDesigner />);

    await waitFor(() => {
      expect(screen.getByText('1')).toBeInTheDocument();
    });

    // Before clicking, properties panel shows placeholder
    expect(screen.getByText('Válassz ki egy elemet a szerkesztéshez')).toBeInTheDocument();

    // Click on the table element on the canvas
    const tableElement = screen.getByText('1').closest('div[class*="absolute"]');
    await user.click(tableElement);

    await waitFor(() => {
      expect(screen.getByText('Asztalszám')).toBeInTheDocument();
    });

    expect(screen.getByText('Kapacitás (fő)')).toBeInTheDocument();
    expect(screen.getByText('Szélesség')).toBeInTheDocument();
    expect(screen.getByText('Magasság')).toBeInTheDocument();
  });

  it('delete button removes selected table', async () => {
    getAllTables.mockResolvedValue(mockTables);
    deleteTable.mockResolvedValue({});
    const user = userEvent.setup();
    renderWithProviders(<FloorPlanDesigner />);

    await waitFor(() => {
      expect(screen.getByText('1')).toBeInTheDocument();
    });

    // Select the table
    const tableElement = screen.getByText('1').closest('div[class*="absolute"]');
    await user.click(tableElement);

    await waitFor(() => {
      expect(screen.getByText('Elem törlése')).toBeInTheDocument();
    });

    await user.click(screen.getByText('Elem törlése'));

    await waitFor(() => {
      expect(deleteTable).toHaveBeenCalledWith(1);
    });
  });

  it('delete hiba eseten toast uzenet', async () => {
    getAllTables.mockResolvedValue(mockTables);
    deleteTable.mockRejectedValue(new Error('net'));
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const user = userEvent.setup();
    renderWithProviders(<FloorPlanDesigner />);

    await waitFor(() => expect(screen.getByText('1')).toBeInTheDocument());
    await user.click(screen.getByText('1').closest('div[class*="absolute"]'));
    await waitFor(() => expect(screen.getByText('Elem törlése')).toBeInTheDocument());
    await user.click(screen.getByText('Elem törlése'));

    await waitFor(() => {
      expect(screen.getByText('Nem sikerült törölni az elemet.')).toBeInTheDocument();
    });
    errSpy.mockRestore();
  });

  it('"+ Fal" gombra fal elemet hoz letre', async () => {
    getAllTables.mockResolvedValue(mockTables);
    const wall = { id: 99, table_number: 1000, type: 'wall', x_pos: 40, y_pos: 40, width: 200, height: 20, capacity: 1, status: 'available' };
    createTable.mockResolvedValue(wall);
    const user = userEvent.setup();
    renderWithProviders(<FloorPlanDesigner />);

    await waitFor(() => expect(screen.getByText('+ Fal')).toBeInTheDocument());
    await user.click(screen.getByText('+ Fal'));

    await waitFor(() => {
      expect(createTable).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'wall', width: 200, height: 20 })
      );
    });
  });

  it('createTable hiba eseten toast uzenet', async () => {
    getAllTables.mockResolvedValue(mockTables);
    createTable.mockRejectedValue(new Error('db'));
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const user = userEvent.setup();
    renderWithProviders(<FloorPlanDesigner />);

    await waitFor(() => expect(screen.getByText('+ Asztal')).toBeInTheDocument());
    await user.click(screen.getByText('+ Asztal'));

    await waitFor(() => {
      expect(screen.getByText('Hiba az elem hozzáadásakor.')).toBeInTheDocument();
    });
    errSpy.mockRestore();
  });

  it('loadTables hiba eseten toast uzenet', async () => {
    getAllTables.mockRejectedValue(new Error('net'));
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    renderWithProviders(<FloorPlanDesigner />);

    await waitFor(() => {
      expect(screen.getByText('Nem sikerült betölteni az alaprajz elemeit.')).toBeInTheDocument();
    });
    errSpy.mockRestore();
  });

  it('szamertek input modositasa persistTableUpdate-et hiv', async () => {
    getAllTables.mockResolvedValue(mockTables);
    updateTablePosition.mockResolvedValue({});
    const user = userEvent.setup();
    renderWithProviders(<FloorPlanDesigner />);

    await waitFor(() => expect(screen.getByText('1')).toBeInTheDocument());
    await user.click(screen.getByText('1').closest('div[class*="absolute"]'));

    // elso spinbutton: Asztalszam
    const inputs = await screen.findAllByRole('spinbutton');
    await user.clear(inputs[0]);
    await user.type(inputs[0], '7');

    await waitFor(() => {
      expect(updateTablePosition).toHaveBeenCalledWith(1, expect.objectContaining({ table_number: 7 }));
    });
  });

  it('WebSocket tables:updated esemenyre silent reload', async () => {
    const { useSocket } = await import('../../../hooks/useSocket');
    let socketHandlers;
    useSocket.mockImplementation((handlers) => { socketHandlers = handlers; });

    getAllTables
      .mockResolvedValueOnce(mockTables)
      .mockResolvedValueOnce([{ ...mockTables[0], table_number: 99 }]);

    renderWithProviders(<FloorPlanDesigner />);
    await waitFor(() => expect(screen.getByText('1')).toBeInTheDocument());

    await socketHandlers['tables:updated']();
    await waitFor(() => expect(screen.getByText('99')).toBeInTheDocument());
  });
});
