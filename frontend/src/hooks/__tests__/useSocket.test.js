import { vi } from 'vitest';
import { renderHook } from '@testing-library/react';

vi.mock('socket.io-client', () => {
  const onHandlers = {};
  const mockSocket = {
    on: vi.fn((event, handler) => { onHandlers[event] = handler; }),
    off: vi.fn(),
    disconnect: vi.fn(),
  };
  return { io: vi.fn(() => mockSocket), _mockSocket: mockSocket, _onHandlers: onHandlers };
});

// Must import after the mock is set up
const { io, _mockSocket: mockSocket } = await import('socket.io-client');
const { useSocket } = await import('../useSocket');

describe('useSocket', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Reset the module-level shared socket between tests by re-importing
    // We clear the mock calls but the shared socket logic is internal
  });

  it('connects when hook mounts (io is called)', () => {
    const handlers = { 'orders:updated': vi.fn() };
    const { unmount } = renderHook(() => useSocket(handlers));

    expect(io).toHaveBeenCalled();
    unmount();
  });

  it('registers event handlers via socket.on', () => {
    const handler1 = vi.fn();
    const handler2 = vi.fn();
    const handlers = { 'orders:updated': handler1, 'tables:updated': handler2 };

    const { unmount } = renderHook(() => useSocket(handlers));

    expect(mockSocket.on).toHaveBeenCalledWith('orders:updated', handler1);
    expect(mockSocket.on).toHaveBeenCalledWith('tables:updated', handler2);
    unmount();
  });

  it('unregisters handlers via socket.off on unmount', () => {
    const handler1 = vi.fn();
    const handler2 = vi.fn();
    const handlers = { 'orders:updated': handler1, 'tables:updated': handler2 };

    const { unmount } = renderHook(() => useSocket(handlers));
    unmount();

    expect(mockSocket.off).toHaveBeenCalledWith('orders:updated', handler1);
    expect(mockSocket.off).toHaveBeenCalledWith('tables:updated', handler2);
  });

  it('multiple hook instances share the same socket (refcounting)', () => {
    const handlers1 = { 'orders:updated': vi.fn() };
    const handlers2 = { 'tables:updated': vi.fn() };

    const hook1 = renderHook(() => useSocket(handlers1));
    const ioCallCount = io.mock.calls.length;

    const hook2 = renderHook(() => useSocket(handlers2));

    // io should only be called once because of the shared socket
    expect(io.mock.calls.length).toBe(ioCallCount);

    // Unmounting the first should not disconnect (refCount > 0)
    hook1.unmount();
    expect(mockSocket.disconnect).not.toHaveBeenCalled();

    // Unmounting the second should disconnect (refCount === 0)
    hook2.unmount();
    expect(mockSocket.disconnect).toHaveBeenCalled();
  });
});
