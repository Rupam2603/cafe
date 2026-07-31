import { createServer } from 'http';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { Server } from 'socket.io';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = express();
const httpServer = createServer(app);

const PORT = process.env.PORT || 5000;
const CLIENT_ORIGIN = process.env.SOCKET_CORS_ORIGIN || 'http://localhost:3000';

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

/*
 * Real-time layer — Socket.io
 * Rooms:
 *   - `order:<orderId>` : joined by the customer's order-tracker page
 *   - `admin`           : joined by /admin/orders and the KDS
 * Events:
 *   - `order:new`      → broadcast to `admin` when a customer places an order
 *   - `order:updated`  → broadcast to `order:<id>` + `admin` on status change
 */
const io = new Server(httpServer, {
  cors: {
    origin: [CLIENT_ORIGIN, 'http://127.0.0.1:3000', 'http://localhost:3000'],
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

let clientCount = 0;

io.on('connection', (socket) => {
  clientCount += 1;
  console.log(`[socket] client connected: ${socket.id} (${clientCount} total)`);

  // Customer order tracker joins its order room
  socket.on('order:join', (orderId) => {
    if (!orderId) return;
    socket.join(`order:${orderId}`);
    console.log(`[socket] ${socket.id} joined order:${orderId}`);
  });

  // Admin dashboards / KDS join the global admin room
  socket.on('admin:join', () => {
    socket.join('admin');
    console.log(`[socket] ${socket.id} joined admin room`);
  });

  socket.on('disconnect', () => {
    clientCount -= 1;
    console.log(`[socket] client disconnected: ${socket.id} (${clientCount} total)`);
  });
});

/*
 * Local bridge — Next.js API routes POST here after a DB write so the socket
 * server can fan the event out to the right room. Only loopback is allowed.
 */
app.post('/api/emit', (req, res) => {
  const remote = req.socket.remoteAddress || '';
  const isLoopback = remote === '127.0.0.1' || remote === '::1' || remote === '::ffff:127.0.0.1';
  if (!isLoopback) {
    return res.status(403).json({ error: 'Forbidden' });
  }
  const { room, event, data } = req.body || {};
  if (!room || !event) {
    return res.status(400).json({ error: 'room and event are required' });
  }
  io.to(String(room)).emit(String(event), data);
  return res.json({ ok: true, room, event });
});

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'aura-backend', sockets: clientCount });
});

app.get('/api/menu', (_req, res) => {
  res.json([
    {
      id: 'express-1',
      name: 'Signature Espresso',
      description: 'Single-origin espresso with rich crema.',
      price: 220,
      category: 'coffee',
      image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1200&q=80',
      featured: true,
      available: true,
    },
    {
      id: 'express-2',
      name: 'Cardamom Latte',
      description: 'House latte with warm spice notes.',
      price: 260,
      category: 'beverages',
      image: 'https://images.unsplash.com/photo-1517705008128-361805f42e86?auto=format&fit=crop&w=1200&q=85',
      featured: true,
      available: true,
    },
  ]);
});

app.post('/api/orders', (req, res) => {
  const order = {
    id: `order-${Date.now()}`,
    orderNumber: `AURA-${Math.floor(1000 + Math.random() * 9000)}`,
    ...req.body,
    status: 'received',
    createdAt: new Date().toISOString(),
  };

  res.status(201).json(order);
});

app.get('/api/reservations', (_req, res) => {
  res.json([
    {
      id: 'res-1',
      resNumber: 'RES-100',
      name: 'Demo Guest',
      email: 'guest@example.com',
      phone: '+91 99999 99999',
      date: '2026-07-30',
      time: '19:00',
      partySize: 2,
      seatingArea: 'indoor',
      status: 'confirmed',
    },
  ]);
});

app.post('/api/reservations', (req, res) => {
  const reservation = {
    id: `res-${Date.now()}`,
    resNumber: `RES-${Math.floor(100 + Math.random() * 900)}`,
    ...req.body,
    status: 'confirmed',
    createdAt: new Date().toISOString(),
  };

  res.status(201).json(reservation);
});

app.use(express.static(path.join(__dirname, '../public')));

httpServer.listen(PORT, () => {
  console.log(`Aura backend + Socket.io running on http://127.0.0.1:${PORT}`);
});
