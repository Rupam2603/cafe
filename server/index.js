import express from 'express';
import cors from 'cors';
import path from 'path';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'aura-backend' });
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
      image: 'https://images.unsplash.com/photo-1517705008128-361805f42e86?auto=format&fit=crop&w=800&q=80',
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

app.listen(PORT, () => {
  console.log(`Aura backend running on http://127.0.0.1:${PORT}`);
});
