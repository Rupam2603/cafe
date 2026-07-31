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

/**
 * Fetch all menu items from the API
 * Returns empty array on failure rather than throwing
 * (caller can decide how to handle empty state)
 */
export async function fetchMenuItems(): Promise<MenuItem[]> {
  try {
    const response = await fetch('/api/menu');
    
    if (!response.ok) {
      // Log for debugging but don't throw - return empty array
      console.warn(`Menu API returned ${response.status}: ${response.statusText}`);
      return [];
    }
    
    const data = await response.json();
    
    // Defensive: ensure we got an array
    if (!Array.isArray(data)) {
      console.warn('Menu API returned non-array data');
      return [];
    }
    
    return data;
  } catch (err) {
    // Network error, CORS, etc. - return empty array
    console.error('Failed to fetch menu items:', err);
    return [];
  }
}

/**
 * Create a new order
 * Expects the API to return the created order with an ID
 */
export async function createOrder(payload: unknown) {
  try {
    const response = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      // Try to get error details from response
      let errorMessage = 'Failed to create order';
      try {
        const errorData = await response.json();
        errorMessage = errorData.message || errorMessage;
      } catch {
        // Response wasn't JSON
      }
      throw new Error(errorMessage);
    }

    return response.json();
  } catch (err) {
    // Re-throw with context
    if (err instanceof Error) {
      throw new Error(`Order creation failed: ${err.message}`);
    }
    throw new Error('Order creation failed: unknown error');
  }
}

/**
 * Create a new reservation
 * Returns the created reservation details
 */
export async function createReservation(payload: unknown) {
  try {
    const response = await fetch('/api/reservations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      let errorMessage = 'Failed to create reservation';
      try {
        const errorData = await response.json();
        errorMessage = errorData.message || errorMessage;
      } catch {
        // Ignore
      }
      throw new Error(errorMessage);
    }

    return response.json();
  } catch (err) {
    if (err instanceof Error) {
      throw new Error(`Reservation failed: ${err.message}`);
    }
    throw new Error('Reservation failed: unknown error');
  }
}
