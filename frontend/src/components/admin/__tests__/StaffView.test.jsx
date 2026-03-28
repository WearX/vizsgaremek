import { vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import StaffView from '../StaffView.jsx';
import { renderWithProviders } from '../../../test/utils.jsx';

vi.mock('../../../services/employeeService', () => ({
  getAllEmployees: vi.fn(),
  createEmployee: vi.fn(),
  updateEmployee: vi.fn(),
  deleteEmployee: vi.fn(),
}));

const { getAllEmployees, createEmployee, updateEmployee, deleteEmployee } =
  await import('../../../services/employeeService');

const mockStaff = [
  { id: 1, full_name: 'Kiss Anna', email: 'anna@test.hu', role: 'waiter', is_active: true },
  { id: 2, full_name: 'Nagy Béla', email: 'bela@test.hu', role: 'chef', is_active: false },
];

describe('StaffView', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('shows loading state initially', () => {
    getAllEmployees.mockReturnValue(new Promise(() => {}));
    renderWithProviders(<StaffView />);
    expect(screen.getByText('Dolgozók betöltése...')).toBeInTheDocument();
  });

  it('after load, renders staff table with names, roles, emails, statuses', async () => {
    getAllEmployees.mockResolvedValue(mockStaff);
    renderWithProviders(<StaffView />);

    await waitFor(() => {
      expect(screen.getByText('Kiss Anna')).toBeInTheDocument();
    });

    expect(screen.getByText('Nagy Béla')).toBeInTheDocument();
    expect(screen.getByText('anna@test.hu')).toBeInTheDocument();
    expect(screen.getByText('bela@test.hu')).toBeInTheDocument();
    expect(screen.getByText('Pincér')).toBeInTheDocument();
    expect(screen.getByText('Szakács')).toBeInTheDocument();
    expect(screen.getByText('Aktív')).toBeInTheDocument();
    expect(screen.getByText('Inaktív')).toBeInTheDocument();
  });

  it('"Új tag felvétele" button opens add modal', async () => {
    getAllEmployees.mockResolvedValue(mockStaff);
    const user = userEvent.setup();
    renderWithProviders(<StaffView />);

    await waitFor(() => {
      expect(screen.getByText('Kiss Anna')).toBeInTheDocument();
    });

    const addButton = screen.getByText('Új tag felvétele');
    await user.click(addButton);

    expect(screen.getByText('Új munkatárs hozzáadása')).toBeInTheDocument();
  });

  it('filling and submitting add form calls createEmployee', async () => {
    getAllEmployees.mockResolvedValue(mockStaff);
    createEmployee.mockResolvedValue({ id: 3, full_name: 'Teszt Elek', email: 'elek@test.hu', role: 'waiter', is_active: true });
    // After create, the refresh call returns updated list
    getAllEmployees.mockResolvedValueOnce(mockStaff).mockResolvedValue([...mockStaff, { id: 3, full_name: 'Teszt Elek', email: 'elek@test.hu', role: 'waiter', is_active: true }]);

    const user = userEvent.setup();
    renderWithProviders(<StaffView />);

    await waitFor(() => {
      expect(screen.getByText('Kiss Anna')).toBeInTheDocument();
    });

    await user.click(screen.getByText('Új tag felvétele'));

    await waitFor(() => {
      expect(screen.getByText('Új munkatárs hozzáadása')).toBeInTheDocument();
    });

    // Fill in the form
    const nameInput = screen.getByPlaceholderText('Szabo Eva');
    const emailInput = screen.getByPlaceholderText('eva@platera.hu');
    const passwordInput = screen.getByPlaceholderText('Jelszó megadása');

    await user.type(nameInput, 'Teszt Elek');
    await user.type(emailInput, 'elek@test.hu');
    await user.selectOptions(screen.getAllByRole('combobox')[0], 'waiter');
    await user.type(passwordInput, 'password123');

    const submitButton = screen.getByText('Hozzáadás');
    await user.click(submitButton);

    await waitFor(() => {
      expect(createEmployee).toHaveBeenCalledWith(expect.objectContaining({
        full_name: 'Teszt Elek',
        email: 'elek@test.hu',
        role: 'waiter',
      }));
    });
  });

  it('edit button opens edit modal with pre-filled data', async () => {
    getAllEmployees.mockResolvedValue(mockStaff);
    const user = userEvent.setup();
    renderWithProviders(<StaffView />);

    await waitFor(() => {
      expect(screen.getByText('Kiss Anna')).toBeInTheDocument();
    });

    // Click the first edit button (svg icon buttons)
    const editButtons = screen.getAllByRole('button').filter(btn => {
      // The edit buttons have the pencil SVG
      const svg = btn.querySelector('svg');
      return svg && btn.closest('td');
    });

    // Find the edit button in the actions column for the first row
    const actionsCells = document.querySelectorAll('td:last-child');
    const firstRowEditButton = actionsCells[0].querySelector('button');
    await user.click(firstRowEditButton);

    await waitFor(() => {
      expect(screen.getByText('Dolgozó szerkesztése')).toBeInTheDocument();
    });

    // Check pre-filled values
    const nameInput = screen.getByDisplayValue('Kiss Anna');
    expect(nameInput).toBeInTheDocument();
    const emailInput = screen.getByDisplayValue('anna@test.hu');
    expect(emailInput).toBeInTheDocument();
  });

  it('delete button with confirm calls deleteEmployee', async () => {
    getAllEmployees.mockResolvedValue(mockStaff);
    deleteEmployee.mockResolvedValue({});
    window.confirm = vi.fn(() => true);

    const user = userEvent.setup();
    renderWithProviders(<StaffView />);

    await waitFor(() => {
      expect(screen.getByText('Kiss Anna')).toBeInTheDocument();
    });

    // Find delete button (second button in actions column)
    const actionsCells = document.querySelectorAll('td:last-child');
    const buttons = actionsCells[0].querySelectorAll('button');
    const deleteButton = buttons[1]; // second button is delete
    await user.click(deleteButton);

    expect(window.confirm).toHaveBeenCalledWith('Biztosan törölni szeretnéd ezt a dolgozót?');
    await waitFor(() => {
      expect(deleteEmployee).toHaveBeenCalledWith(1);
    });
  });

  it('shows error state when fetch fails', async () => {
    getAllEmployees.mockRejectedValue(new Error('Network error'));
    renderWithProviders(<StaffView />);

    await waitFor(() => {
      expect(screen.getByText('Nem sikerült betölteni a dolgozókat')).toBeInTheDocument();
    });

    expect(screen.getByText('Újrapróbálás')).toBeInTheDocument();
  });

  it('createEmployee hiba eseten toast uzenet', async () => {
    getAllEmployees.mockResolvedValue(mockStaff);
    createEmployee.mockRejectedValue(new Error('fail'));
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const user = userEvent.setup();

    renderWithProviders(<StaffView />);
    await waitFor(() => expect(screen.getByText('Kiss Anna')).toBeInTheDocument());

    await user.click(screen.getByText('Új tag felvétele'));
    await user.type(screen.getByPlaceholderText('Szabo Eva'), 'X');
    await user.type(screen.getByPlaceholderText('eva@platera.hu'), 'x@y');
    await user.selectOptions(screen.getAllByRole('combobox')[0], 'waiter');
    await user.type(screen.getByPlaceholderText('Jelszó megadása'), 'pw');
    await user.click(screen.getByText('Hozzáadás'));

    await waitFor(() => {
      expect(screen.getByText('Nem sikerült hozzáadni a dolgozót.')).toBeInTheDocument();
    });
    errSpy.mockRestore();
  });

  it('updateEmployee modositas sikeres es frissit', async () => {
    getAllEmployees
      .mockResolvedValueOnce(mockStaff)
      .mockResolvedValue([{ ...mockStaff[0], full_name: 'Kiss Anna Uj' }, mockStaff[1]]);
    updateEmployee.mockResolvedValue({ id: 1, full_name: 'Kiss Anna Uj', email: 'anna@test.hu', role: 'waiter', is_active: true });

    const user = userEvent.setup();
    renderWithProviders(<StaffView />);
    await waitFor(() => expect(screen.getByText('Kiss Anna')).toBeInTheDocument());

    // edit gomb az elso soron
    const actionsCells = document.querySelectorAll('td:last-child');
    const firstRowEditButton = actionsCells[0].querySelector('button');
    await user.click(firstRowEditButton);

    await waitFor(() => expect(screen.getByText('Dolgozó szerkesztése')).toBeInTheDocument());

    const nameInput = screen.getByDisplayValue('Kiss Anna');
    await user.clear(nameInput);
    await user.type(nameInput, 'Kiss Anna Uj');

    await user.click(screen.getByText('Frissítés'));

    await waitFor(() => {
      expect(updateEmployee).toHaveBeenCalledWith(1, expect.objectContaining({
        full_name: 'Kiss Anna Uj',
      }));
    });
  });

  it('updateEmployee hiba eseten toast uzenet', async () => {
    getAllEmployees.mockResolvedValue(mockStaff);
    updateEmployee.mockRejectedValue(new Error('fail'));
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    const user = userEvent.setup();
    renderWithProviders(<StaffView />);
    await waitFor(() => expect(screen.getByText('Kiss Anna')).toBeInTheDocument());

    const actionsCells = document.querySelectorAll('td:last-child');
    await user.click(actionsCells[0].querySelector('button'));
    await waitFor(() => expect(screen.getByText('Dolgozó szerkesztése')).toBeInTheDocument());
    await user.click(screen.getByText('Frissítés'));

    await waitFor(() => {
      expect(screen.getByText('Nem sikerült frissíteni a dolgozót.')).toBeInTheDocument();
    });
    errSpy.mockRestore();
  });

  it('delete megszakitas window.confirm false eseten nem hivja a service-t', async () => {
    getAllEmployees.mockResolvedValue(mockStaff);
    window.confirm = vi.fn(() => false);

    const user = userEvent.setup();
    renderWithProviders(<StaffView />);
    await waitFor(() => expect(screen.getByText('Kiss Anna')).toBeInTheDocument());

    const actionsCells = document.querySelectorAll('td:last-child');
    const buttons = actionsCells[0].querySelectorAll('button');
    await user.click(buttons[1]);

    expect(deleteEmployee).not.toHaveBeenCalled();
  });

  it('delete hiba eseten toast uzenet', async () => {
    getAllEmployees.mockResolvedValue(mockStaff);
    deleteEmployee.mockRejectedValue(new Error('fail'));
    window.confirm = vi.fn(() => true);
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    const user = userEvent.setup();
    renderWithProviders(<StaffView />);
    await waitFor(() => expect(screen.getByText('Kiss Anna')).toBeInTheDocument());

    const actionsCells = document.querySelectorAll('td:last-child');
    const buttons = actionsCells[0].querySelectorAll('button');
    await user.click(buttons[1]);

    await waitFor(() => {
      expect(screen.getByText('Nem sikerült törölni a dolgozót.')).toBeInTheDocument();
    });
    errSpy.mockRestore();
  });
});
