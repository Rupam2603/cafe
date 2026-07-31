export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  available?: boolean;
  dietary?: string;
  calories?: number;
  prepTime?: string;
  featured?: boolean;
}

export async function fetchMenuItems(): Promise<MenuItem[]> {
  const response = await fetch('/api/menu');
  if (!response.ok) {
    throw new Error('Failed to load menu data');
  }
  return response.json();
}

export async function createOrder(payload: unknown) {
  const response = await fetch('/api/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error('Failed to create order');
  }

  return response.json();
}

export async function createReservation(payload: unknown) {
  const response = await fetch('/api/reservations', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error('Failed to create reservation');
  }

  return response.json();
}
