/**
 * Server-side Socket.io helper.
 *
 * The realtime Socket.io server runs as a separate process (`npm run dev:server`,
 * see server/index.js). Next.js API routes call emitToRoom() after any DB write
 * that should be pushed live (order created, status changed, etc.).
 *
 * It is intentionally best-effort: if the socket server is down, the API route
 * still succeeds and clients fall back to polling.
 */

const SOCKET_SERVER_URL =
  process.env.NEXT_PUBLIC_SOCKET_URL || process.env.SOCKET_SERVER_URL || 'http://127.0.0.1:5000';

/**
 * Fan an event out to a socket room via the local emit bridge.
 * @param room  Room name, e.g. `order:abc123` or `admin`
 * @param event Event name, e.g. `order:updated` or `order:new`
 * @param data  Payload delivered to listeners
 */
export async function emitToRoom(room: string, event: string, data?: unknown): Promise<void> {
  try {
    await fetch(`${SOCKET_SERVER_URL}/api/emit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ room, event, data }),
      // Realtime is best-effort — never block the API response on it.
      signal: AbortSignal.timeout(1500),
    });
  } catch (err) {
    console.warn(`[socket] emit failed (${event} -> ${room}):`, err);
  }
}
