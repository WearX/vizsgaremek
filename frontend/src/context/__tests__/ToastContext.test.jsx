import React from 'react';
import { render, screen, act } from '@testing-library/react';
import { renderHook } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { ToastProvider, useToast } from '../ToastContext';

describe('useToast', () => {
  it('throws when used outside ToastProvider', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});

    expect(() => renderHook(() => useToast())).toThrow(
      'useToast csak ToastProvideren belül használható'
    );

    spy.mockRestore();
  });
});

// Test consumer that lets us invoke addToast from tests
function TestConsumer({ message, type, duration }) {
  const { addToast } = useToast();
  return (
    <button
      data-testid="add-toast"
      onClick={() => addToast({ message, type, duration })}
    >
      Add Toast
    </button>
  );
}

describe('ToastProvider', () => {
  it('addToast adds a toast that renders with the message', async () => {
    const user = userEvent.setup();

    render(
      <ToastProvider>
        <TestConsumer message="Operation successful" type="info" />
      </ToastProvider>
    );

    await user.click(screen.getByTestId('add-toast'));

    expect(screen.getByText('Operation successful')).toBeInTheDocument();
  });

  it('toast with type success renders with title Siker', async () => {
    const user = userEvent.setup();

    render(
      <ToastProvider>
        <TestConsumer message="Saved!" type="success" />
      </ToastProvider>
    );

    await user.click(screen.getByTestId('add-toast'));

    expect(screen.getByText('Siker')).toBeInTheDocument();
    expect(screen.getByText('Saved!')).toBeInTheDocument();
  });

  it('toast with type error renders with title Hiba', async () => {
    const user = userEvent.setup();

    render(
      <ToastProvider>
        <TestConsumer message="Failed!" type="error" />
      </ToastProvider>
    );

    await user.click(screen.getByTestId('add-toast'));

    expect(screen.getByText('Hiba')).toBeInTheDocument();
    expect(screen.getByText('Failed!')).toBeInTheDocument();
  });

  it('toast with type info renders with title Infó', async () => {
    const user = userEvent.setup();

    render(
      <ToastProvider>
        <TestConsumer message="FYI" type="info" />
      </ToastProvider>
    );

    await user.click(screen.getByTestId('add-toast'));

    expect(screen.getByText('Infó')).toBeInTheDocument();
    expect(screen.getByText('FYI')).toBeInTheDocument();
  });

  it('clicking dismiss button removes the toast', async () => {
    const user = userEvent.setup();

    render(
      <ToastProvider>
        <TestConsumer message="Dismiss me" type="info" />
      </ToastProvider>
    );

    await user.click(screen.getByTestId('add-toast'));
    expect(screen.getByText('Dismiss me')).toBeInTheDocument();

    const dismissButton = screen.getByLabelText('Értesítés bezárása');
    await user.click(dismissButton);

    expect(screen.queryByText('Dismiss me')).not.toBeInTheDocument();
  });

  it('ismeretlen type eseten info stilust hasznal fallbackkent', async () => {
    const user = userEvent.setup();

    render(
      <ToastProvider>
        <TestConsumer message="Weird" type="unknown-type" />
      </ToastProvider>
    );

    await user.click(screen.getByTestId('add-toast'));

    // info stilus title-je "Infó"
    expect(screen.getByText('Infó')).toBeInTheDocument();
    expect(screen.getByText('Weird')).toBeInTheDocument();
  });

  it('crypto.randomUUID nelkul is mukodik a fallback id-vel', async () => {
    const originalCrypto = globalThis.crypto;
    Object.defineProperty(globalThis, 'crypto', { value: {}, configurable: true });

    const user = userEvent.setup();
    render(
      <ToastProvider>
        <TestConsumer message="NoUUID" type="info" />
      </ToastProvider>
    );

    await user.click(screen.getByTestId('add-toast'));
    expect(screen.getByText('NoUUID')).toBeInTheDocument();

    Object.defineProperty(globalThis, 'crypto', { value: originalCrypto, configurable: true });
  });

  it('toast auto-removes after duration', () => {
    vi.useFakeTimers();

    render(
      <ToastProvider>
        <TestConsumer message="Auto remove" type="info" duration={2000} />
      </ToastProvider>
    );

    act(() => {
      screen.getByTestId('add-toast').click();
    });

    expect(screen.getByText('Auto remove')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(2000);
    });

    expect(screen.queryByText('Auto remove')).not.toBeInTheDocument();

    vi.useRealTimers();
  });
});
