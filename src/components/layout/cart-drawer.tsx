'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight, Truck, Store, Coffee } from 'lucide-react';
import { useCart } from '../providers/cart-provider';
import { formatPrice } from '@/lib/utils';

export function CartDrawer() {
  const {
    items,
    isCartOpen,
    setIsCartOpen,
    removeItem,
    updateQuantity,
    subtotal,
    tax,
    deliveryFee,
    orderType,
    setOrderType,
    tipAmount,
    setTipAmount,
    total,
  } = useCart();

  if (!isCartOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-stone-950/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-300">
      <div className="absolute inset-0" onClick={() => setIsCartOpen(false)} />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-stone-50 dark:bg-stone-900 border-l border-stone-200 dark:border-stone-800 shadow-2xl flex flex-col">
          {/* Header */}
          <div className="p-5 border-b border-stone-200 dark:border-stone-800 flex items-center justify-between bg-white dark:bg-stone-900">
            <div className="flex items-center gap-2.5">
              <ShoppingBag className="w-5 h-5 text-amber-500" />
              <h2 className="font-serif text-lg font-bold text-stone-900 dark:text-stone-100">Your Artisan Order</h2>
              <span className="bg-amber-500/10 text-amber-600 dark:text-amber-400 text-xs font-semibold px-2 py-0.5 rounded-full">
                {items.length} {items.length === 1 ? 'item' : 'items'}
              </span>
            </div>
            <button
              onClick={() => setIsCartOpen(false)}
              className="p-2 rounded-xl text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Order Type Toggle */}
          <div className="p-4 bg-stone-100 dark:bg-stone-950 border-b border-stone-200 dark:border-stone-800">
            <div className="grid grid-cols-2 gap-2 bg-stone-200 dark:bg-stone-900 p-1 rounded-xl">
              <button
                onClick={() => setOrderType('pickup')}
                className={`flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-semibold transition ${
                  orderType === 'pickup'
                    ? 'bg-amber-500 text-stone-950 shadow-xs'
                    : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
                }`}
              >
                <Store className="w-3.5 h-3.5" />
                Counter Pickup
              </button>
              <button
                onClick={() => setOrderType('delivery')}
                className={`flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-semibold transition ${
                  orderType === 'delivery'
                    ? 'bg-amber-500 text-stone-950 shadow-xs'
                    : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
                }`}
              >
                <Truck className="w-3.5 h-3.5" />
                Local Delivery
              </button>
            </div>
          </div>

          {/* Item List */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {items.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-3">
                <div className="w-16 h-16 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-500 mb-2">
                  <Coffee className="w-8 h-8" />
                </div>
                <h3 className="font-serif text-lg font-semibold text-stone-800 dark:text-stone-200">Your cart is empty</h3>
                <p className="text-sm text-stone-500 dark:text-stone-400 max-w-xs">
                  Discover our single-origin coffees, handcrafted teas, and freshly baked viennoiserie.
                </p>
                <button
                  onClick={() => setIsCartOpen(false)}
                  className="mt-4 bg-amber-600 hover:bg-amber-700 text-white font-medium text-sm px-5 py-2.5 rounded-xl transition shadow"
                >
                  Explore Menu
                </button>
              </div>
            ) : (
              items.map((item) => {
                let unitPrice = item.price;
                if (item.options.size === 'Large') unitPrice += 75;
                if (item.options.size === 'Extra Large') unitPrice += 125;
                if (item.options.milk && item.options.milk.includes('₹80')) unitPrice += 80;

                return (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-2xl bg-white dark:bg-stone-800/80 border border-stone-200 dark:border-stone-700/60 shadow-xs flex gap-3.5 items-center"
                  >
                    <div className="relative w-16 h-16 rounded-xl overflow-hidden shrink-0 bg-stone-100 dark:bg-stone-900">
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-sm text-stone-900 dark:text-stone-100 truncate">{item.name}</h4>
                      <p className="text-xs text-amber-600 dark:text-amber-400 font-medium">
                        {formatPrice(unitPrice)}
                      </p>

                      {/* Options */}
                      {(item.options.size || item.options.milk) && (
                        <p className="text-[11px] text-stone-500 dark:text-stone-400 truncate mt-0.5">
                          {[item.options.size, item.options.milk].filter(Boolean).join(' • ')}
                        </p>
                      )}

                      {/* Quantity Controls */}
                      <div className="flex items-center gap-2 mt-2">
                        <div className="flex items-center border border-stone-200 dark:border-stone-700 rounded-lg bg-stone-50 dark:bg-stone-900">
                          <button
                            onClick={() => updateQuantity(item.id, -1)}
                            className="p-1 text-stone-500 hover:text-stone-900 dark:hover:text-stone-100 transition"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-2 text-xs font-semibold text-stone-900 dark:text-stone-100">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.id, 1)}
                            className="p-1 text-stone-500 hover:text-stone-900 dark:hover:text-stone-100 transition"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <button
                          onClick={() => removeItem(item.id)}
                          className="p-1 text-red-500/80 hover:text-red-600 transition ml-auto"
                          title="Remove"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer Summary & Checkout */}
          {items.length > 0 && (
            <div className="p-5 border-t border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 space-y-3">
              {/* Tip Selection */}
              <div>
                <div className="flex justify-between items-center text-xs mb-1.5">
                  <span className="text-stone-600 dark:text-stone-400 font-medium">Add Barista Tip</span>
                  <span className="text-amber-600 dark:text-amber-400 font-semibold">{formatPrice(tipAmount)}</span>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {[200, 300, 500, 0].map((amount) => (
                    <button
                      key={amount}
                      onClick={() => setTipAmount(amount)}
                      className={`py-1 rounded-lg text-xs font-medium border transition ${
                        tipAmount === amount
                          ? 'bg-amber-500/20 text-amber-600 border-amber-500/50 font-bold'
                          : 'border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-400 hover:border-amber-500/30'
                      }`}
                    >
                      {amount === 0 ? 'No tip' : `₹${amount}`}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price Breakdown */}
              <div className="space-y-1.5 text-xs text-stone-600 dark:text-stone-400 pt-2 border-t border-stone-100 dark:border-stone-800">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-medium text-stone-900 dark:text-stone-200">{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Estimated Tax (8.25%)</span>
                  <span className="font-medium text-stone-900 dark:text-stone-200">{formatPrice(tax)}</span>
                </div>
                {orderType === 'delivery' && (
                  <div className="flex justify-between">
                    <span>Delivery Fee</span>
                    <span className="font-medium text-stone-900 dark:text-stone-200">{formatPrice(deliveryFee)}</span>
                  </div>
                )}
                <div className="flex justify-between text-base font-bold text-stone-900 dark:text-amber-100 pt-2 border-t border-stone-200 dark:border-stone-800">
                  <span>Total</span>
                  <span className="text-amber-600 dark:text-amber-400">{formatPrice(total)}</span>
                </div>
              </div>

              {/* Proceed Button */}
              <Link
                href="/checkout"
                onClick={() => setIsCartOpen(false)}
                className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-700 hover:to-amber-600 text-white font-bold py-3.5 rounded-xl transition shadow-lg shadow-amber-600/20 mt-2"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
