import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_API_BASE_URL
  ? new URL(import.meta.env.VITE_API_BASE_URL).origin
  : 'http://localhost:3000';

let sharedSocket = null;
let refCount = 0;

function getSocket() {
  if (!sharedSocket) {
    sharedSocket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      autoConnect: true,
    });
  }
  refCount++;
  return sharedSocket;
}

function releaseSocket() {
  refCount--;
  if (refCount <= 0 && sharedSocket) {
    sharedSocket.disconnect();
    sharedSocket = null;
    refCount = 0;
  }
}

// socket esemenyekre feliratkozas
export function useSocket(events) {
  const socketRef = useRef(null);

  useEffect(() => {
    const socket = getSocket();
    socketRef.current = socket;

    const entries = Object.entries(events);
    for (const [event, handler] of entries) {
      socket.on(event, handler);
    }

    return () => {
      for (const [event, handler] of entries) {
        socket.off(event, handler);
      }
      releaseSocket();
    };
    // Re-subscribe when the caller's callback references change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return socketRef;
}
