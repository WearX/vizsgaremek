import React from 'react';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { renderWithProviders } from '../../test/utils';
import Login from '../Login';

// We need to get the actual navigate mock from the module
const mockNavigate = vi.fn();

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

describe('Login', () => {
  beforeEach(() => {
    mockNavigate.mockClear();
  });

  it('renders email and password fields and submit button', () => {
    renderWithProviders(<Login />);

    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/jelszó/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /bejelentkezés/i })).toBeInTheDocument();
  });

  it('submit button shows "Bejelentkezés" text', () => {
    renderWithProviders(<Login />);

    const submitButton = screen.getByRole('button', { name: /bejelentkezés/i });
    expect(submitButton).toHaveTextContent('Bejelentkezés');
  });

  it('on form submit, calls login with email and password', async () => {
    const user = userEvent.setup();
    const loginMock = vi.fn().mockResolvedValue({ success: false, error: '' });

    renderWithProviders(<Login />, {
      authValue: { login: loginMock },
    });

    await user.type(screen.getByLabelText(/email/i), 'test@example.com');
    await user.type(screen.getByLabelText(/jelszó/i), 'password123');
    await user.click(screen.getByRole('button', { name: /bejelentkezés/i }));

    await waitFor(() => {
      expect(loginMock).toHaveBeenCalledWith('test@example.com', 'password123');
    });
  });

  it('on successful login, navigates to redirect path', async () => {
    const user = userEvent.setup();
    const loginMock = vi.fn().mockResolvedValue({
      success: true,
      redirectPath: '/admin',
    });

    renderWithProviders(<Login />, {
      authValue: { login: loginMock },
    });

    await user.type(screen.getByLabelText(/email/i), 'admin@test.com');
    await user.type(screen.getByLabelText(/jelszó/i), 'pass');
    await user.click(screen.getByRole('button', { name: /bejelentkezés/i }));

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/admin', { replace: true });
    });
  });

  it('on failed login, shows error message', async () => {
    const user = userEvent.setup();
    const loginMock = vi.fn().mockResolvedValue({
      success: false,
      error: 'bad',
    });

    renderWithProviders(<Login />, {
      authValue: { login: loginMock },
    });

    await user.type(screen.getByLabelText(/email/i), 'fail@test.com');
    await user.type(screen.getByLabelText(/jelszó/i), 'wrong');
    await user.click(screen.getByRole('button', { name: /bejelentkezés/i }));

    await waitFor(() => {
      expect(screen.getByText('bad')).toBeInTheDocument();
    });
  });

  it('shows loading state while submitting', async () => {
    const user = userEvent.setup();
    // Create a login that never resolves so loading state persists
    const loginMock = vi.fn().mockReturnValue(new Promise(() => {}));

    renderWithProviders(<Login />, {
      authValue: { login: loginMock },
    });

    await user.type(screen.getByLabelText(/email/i), 'test@test.com');
    await user.type(screen.getByLabelText(/jelszó/i), 'pass');
    await user.click(screen.getByRole('button', { name: /bejelentkezés/i }));

    await waitFor(() => {
      expect(screen.getByText('Bejelentkezés...')).toBeInTheDocument();
    });
  });

  it('"Vissza a főoldalra" link navigates to home', async () => {
    const user = userEvent.setup();

    renderWithProviders(<Login />);

    const backButton = screen.getByText('Vissza a főoldalra');
    expect(backButton).toBeInTheDocument();

    await user.click(backButton);

    expect(mockNavigate).toHaveBeenCalledWith('/');
  });
});
