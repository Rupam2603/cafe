'use client';

import React, { 
  createContext, 
  useContext, 
  useEffect, 
  useState, 
  useCallback, 
  useRef 
} from 'react';

// Type definitions - kept simple and practical
export interface CartItemOption {
  size?: 'Regular' | 'Large' | 'Extra Large';
  milk?: 'Whole' | 'Oat Milk (+ ₹80)' | 'Almond Milk (+ ₹80)' | 'None';
  sweetness?: 'Standard' | 'Less Sweet' | 'Extra Sweet';
  extras?: string[];
  notes?: string;
}

export interface CartItem {
  id: string; // unique item instance id in cart
  menuItemId: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  options: CartItemOption;
}

interface CartContextType {
  items: CartItem[];
  addItem: (item: Omit<CartItem, 'id'>) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, delta: number) => void;
  clearCart: () => void;
  subtotal: number;
  tax: number;
  deliveryFee: number;
  orderType: 'pickup' | 'delivery' | 'dine-in';
  setOrderType: (type: 'pickup' | 'delivery' | 'dine-in') => void;
  tipAmount: number;
  setTipAmount: (amount: number) => void;
  total: number;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
}

// Internal context - undefined by default, throws if used outside provider
const CartContext = createContext<CartContextType | undefined>(undefined);

/**
 * Cart Provider - handles all cart state and persistence
 * Uses localStorage with debounced writes to avoid excessive I/O
 */
export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [orderType, setOrderType] = useState<'pickup' | 'delivery' | 'dine-in'>('pickup');
  const [tipAmount, setTipAmount] = useState<number>(3.00);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);

  // Debounced localStorage save - prevents write thrashing
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const pendingItemsRef = useRef<CartItem[]>(items);

  // Load cart from localStorage on mount
  // Using a try/catch because localStorage can be unavailable in some environments
  useEffect(() => {
    try {
      const saved = localStorage.getItem('aura_cafe_cart');
      if (saved) {
        const parsed = JSON.parse(saved);
        // Basic validation - ensure it's an array
        if (Array.isArray(parsed)) {
          setItems(parsed);
        }
      }
    } catch {
      // Silently fail - localStorage might be disabled or corrupted
      // Cart will just start empty
    }
    setIsInitialized(true);
  }, []);

  // Save to localStorage (debounced to 300ms)
  // This avoids writing on every single state change
  useEffect(() => {
    if (!isInitialized) return;
    
    // Keep a ref to current items for the timeout callback
    pendingItemsRef.current = items;
    
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }
    
    saveTimeoutRef.current = setTimeout(() => {
      try {
        localStorage.setItem('aura_cafe_cart', JSON.stringify(pendingItemsRef.current));
      } catch {
        // Ignore errors - storage full, private browsing, etc.
      }
    }, 300);

    // Cleanup on unmount or items change
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, [items, isInitialized]);

  /**
   * Add item to cart - merges with existing if same options
   * Uses a composite key based on menuItemId + JSON.stringify(options)
   */
  const addItem = useCallback((item: Omit<CartItem, 'id'>) => {
    // Create a deterministic ID based on the item + options
    // This way adding the same drink with same options increments quantity
    const instanceId = `${item.menuItemId}-${JSON.stringify(item.options)}`;
    
    setItems((prev) => {
      const existing = prev.find((i) => i.id === instanceId);
      
      if (existing) {
        // Item exists with same options - just bump quantity
        return prev.map((i) =>
          i.id === instanceId ? { ...i, quantity: i.quantity + item.quantity } : i
        );
      }
      
      // New item variant - add to cart
      return [...prev, { ...item, id: instanceId }];
    });
    
    // Auto-open cart drawer for immediate feedback
    setIsCartOpen(true);
  }, []);

  /**
   * Remove item completely from cart
   */
  const removeItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  }, []);

  /**
   * Update quantity by delta (+1, -1, etc.)
   * Removes item if quantity drops to 0 or below
   */
  const updateQuantity = useCallback((id: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((i) => {
          if (i.id === id) {
            const newQty = i.quantity + delta;
            return newQty > 0 ? { ...i, quantity: newQty } : null;
          }
          return i;
        })
        // Filter out nulls (items that hit 0 quantity)
        .filter(Boolean) as CartItem[]
    );
  }, []);

  /**
   * Clear entire cart - used after successful order
   */
  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  // Calculate subtotal with option pricing
  const subtotal = items.reduce((acc, item) => {
    let itemPrice = item.price;
    
    // Size modifiers
    if (item.options.size === 'Large') itemPrice += 75;
    if (item.options.size === 'Extra Large') itemPrice += 125;
    
    // Milk modifiers (Oat/Almond add ₹80)
    if (item.options.milk && item.options.milk.includes('₹80')) itemPrice += 80;
    
    return acc + itemPrice * item.quantity;
  }, 0);

  // Tax at 8.25% - rounded to whole rupees
  const tax = Number((subtotal * 0.0825).toFixed(0));
  
  // Delivery fee only for delivery orders
  const deliveryFee = orderType === 'delivery' ? 60 : 0;
  
  // Total including tip - rounded to whole rupees
  const total = Number((subtotal + tax + deliveryFee + tipAmount).toFixed(0));

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        subtotal,
        tax,
        deliveryFee,
        orderType,
        setOrderType,
        tipAmount,
        setTipAmount,
        total,
        isCartOpen,
        setIsCartOpen,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

/**
 * Hook to access cart context
 * Throws helpful error if used outside provider
 */
export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
