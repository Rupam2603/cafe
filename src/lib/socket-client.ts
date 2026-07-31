/**
 * Client-side Socket.io singleton.
 *
 * Import this from 'use client' components only. Components can join their
 * relevant room(s) to receive realtime events:
 *
 *   const socket = joinOrderRoom(orderId);
 *   socket.on('order:updated', (order) => ...);
 *
 * The connection auto-reconnects, so the UI keeps working (via polling
 * fallbacks) even when the socket server is briefly unavailable.
 */

import { io, type Socket } from 'socket.io-client';

let socket: Socket | null = null;

export function getSocket(): Socket {
  if (!socket) {
    const url = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://127.0.0.1:5000';
    socket = io(url, {
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: Infinity,
      transports: ['websocket', 'polling'],
    });
  }
  return socket;
}

/** Connect and join the room for a specific order (customer order tracker). */
export function joinOrderRoom(orderId: string): Socket {
  const s = getSocket();
  if (s.connected) s.emit('order:join', orderId);
  else s.once('connect', () => s.emit('order:join', orderId));
  return s;
}

/** Connect and join the admin room (admin orders board, KDS). */
export function joinAdminRoom(): Socket {
  const s = getSocket();
  if (s.connected) s.emit('admin:join');
  else s.once('connect', () => s.emit('admin:join'));
  return s;
}

/** True once the client is currently connected to the socket server. */
export function isSocketConnected(): boolean {
  return socket?.connected ?? false;
}
