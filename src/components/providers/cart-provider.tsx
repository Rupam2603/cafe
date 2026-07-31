'use client';

import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';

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

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [orderType, setOrderType] = useState<'pickup' | 'delivery' | 'dine-in'>('pickup');
  const [tipAmount, setTipAmount] = useState<number>(3.00);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);

  // Debounced localStorage save
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const pendingItemsRef = useRef<CartItem[]>(items);

  // Load from local storage
  useEffect(() => {
    try {
      const saved = localStorage.getItem('aura_cafe_cart');
      if (saved) {
        setItems(JSON.parse(saved));
      }
    } catch {
      // Ignore fallback
    }
    setIsInitialized(true);
  }, []);

  // Save to local storage (debounced)
  useEffect(() => {
    if (!isInitialized) return;
    
    pendingItemsRef.current = items;
    
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }
    
    saveTimeoutRef.current = setTimeout(() => {
      try {
        localStorage.setItem('aura_cafe_cart', JSON.stringify(pendingItemsRef.current));
      } catch {
        // Ignore errors
      }
    }, 300);

    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, [items, isInitialized]);

  const addItem = useCallback((item: Omit<CartItem, 'id'>) => {
    const instanceId = `${item.menuItemId}-${JSON.stringify(item.options)}`;
    setItems((prev) => {
      const existing = prev.find((i) => i.id === instanceId);
      if (existing) {
        return prev.map((i) =>
          i.id === instanceId ? { ...i, quantity: i.quantity + item.quantity } : i
        );
      }
      return [...prev, { ...item, id: instanceId }];
    });
    setIsCartOpen(true);
  }, []);

  const removeItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  }, []);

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
        .filter(Boolean) as CartItem[]
    );
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const subtotal = items.reduce((acc, item) => {
    let itemPrice = item.price;
    if (item.options.size === 'Large') itemPrice += 75;
    if (item.options.size === 'Extra Large') itemPrice += 125;
    if (item.options.milk && item.options.milk.includes('₹80')) itemPrice += 80;
    return acc + itemPrice * item.quantity;
  }, 0);

  const tax = Number((subtotal * 0.0825).toFixed(0));
  const deliveryFee = orderType === 'delivery' ? 60 : 0;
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

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
