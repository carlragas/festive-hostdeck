import { io } from 'socket.io-client';

const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');
let socketInstance = null;

export function getSocket() {
  if (!socketInstance) {
    socketInstance = io(API_BASE || undefined, {
      autoConnect: true,
      transports: ['websocket', 'polling'],
    });
  }
  return socketInstance;
}
