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
    <div className="fixed inset-0 z-50 overflow-hidden bg-[#33210d]/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-300">
      <div className="absolute inset-0" onClick={() => setIsCartOpen(false)} />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md flex flex-col border-l border-[#e8e4dd] bg-[#fcf9f4] shadow-2xl">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[#e8e4dd] bg-[#fcf9f4] p-5">
            <div className="flex items-center gap-2.5">
              <ShoppingBag className="h-5 w-5 text-[#4b3621]" />
              <h2 className="aura-display text-lg font-bold text-[#33210d]">Your Artisan Order</h2>
              <span className="rounded-full bg-[#efe0cd] px-2 py-0.5 text-xs font-semibold text-[#4b3621]">
                {items.length} {items.length === 1 ? 'item' : 'items'}
              </span>
            </div>
            <button
              onClick={() => setIsCartOpen(false)}
              className="rounded-xl p-2 text-[#7a7065] transition hover:bg-[#efe0cd] hover:text-[#33210d]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Order Type Toggle */}
          <div className="border-b border-[#e8e4dd] bg-[#f0ede9] p-4">
            <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#e5e2dd] p-1">
              <button
                onClick={() => setOrderType('pickup')}
                className={`flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition ${
                  orderType === 'pickup'
                    ? 'bg-[#4b3621] text-[#efe0cd] shadow-xs'
                    : 'text-[#4e453d] hover:text-[#33210d]'
                }`}
              >
                <Store className="h-3.5 w-3.5" />
                Counter Pickup
              </button>
              <button
                onClick={() => setOrderType('delivery')}
                className={`flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition ${
                  orderType === 'delivery'
                    ? 'bg-[#4b3621] text-[#efe0cd] shadow-xs'
                    : 'text-[#4e453d] hover:text-[#33210d]'
                }`}
              >
                <Truck className="h-3.5 w-3.5" />
                Local Delivery
              </button>
            </div>
          </div>

          {/* Item List */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {items.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center space-y-3 p-6 text-center">
                <div className="mb-2 flex h-16 w-16 items-center justify-center rounded-full bg-[#efe0cd] text-[#4b3621]">
                  <Coffee className="h-8 w-8" />
                </div>
                <h3 className="aura-display text-lg font-semibold text-[#33210d]">Your cart is empty</h3>
                <p className="max-w-xs text-sm text-[#4e453d]">
                  Discover our single-origin coffees, handcrafted teas, and freshly baked viennoiserie.
                </p>
                <button
                  onClick={() => setIsCartOpen(false)}
                  className="mt-4 rounded-xl bg-[#4b3621] px-5 py-2.5 text-sm font-medium text-[#efe0cd] shadow transition hover:bg-[#33210d]"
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
                    className="flex items-center gap-3.5 rounded-2xl border border-[#e8e4dd] bg-[#fcf9f4] p-3.5 shadow-xs"
                  >
                    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[#f0ede9]">
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h4 className="truncate text-sm font-semibold text-[#33210d]">{item.name}</h4>
                      <p className="text-xs font-medium text-[#4b3621]">
                        {formatPrice(unitPrice)}
                      </p>

                      {/* Options */}
                      {(item.options.size || item.options.milk) && (
                        <p className="mt-0.5 truncate text-[11px] text-[#4e453d]">
                          {[item.options.size, item.options.milk].filter(Boolean).join(' • ')}
                        </p>
                      )}

                      {/* Quantity Controls */}
                      <div className="mt-2 flex items-center gap-2">
                        <div className="flex items-center rounded-lg border border-[#d2c4ba] bg-[#f6f3ee]">
                          <button
                            onClick={() => updateQuantity(item.id, -1)}
                            className="p-1 text-[#4e453d] transition hover:text-[#33210d]"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="px-2 text-xs font-semibold text-[#33210d]">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.id, 1)}
                            className="p-1 text-[#4e453d] transition hover:text-[#33210d]"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <button
                          onClick={() => removeItem(item.id)}
                          className="ml-auto p-1 text-red-500/80 transition hover:text-red-600"
                          title="Remove"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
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
            <div className="space-y-3 border-t border-[#e8e4dd] bg-[#fcf9f4] p-5">
              {/* Tip Selection */}
              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="font-medium text-[#4e453d]">Add Barista Tip</span>
                  <span className="font-semibold text-[#4b3621]">{formatPrice(tipAmount)}</span>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {[200, 300, 500, 0].map((amount) => (
                    <button
                      key={amount}
                      onClick={() => setTipAmount(amount)}
                      className={`rounded-lg border py-1 text-xs font-medium transition ${
                        tipAmount === amount
                          ? 'border-[#4b3621]/50 bg-[#efe0cd] font-bold text-[#4b3621]'
                          : 'border-[#e8e4dd] text-[#4e453d] hover:border-[#4b3621]/30'
                      }`}
                    >
                      {amount === 0 ? 'No tip' : `₹${amount}`}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price Breakdown */}
              <div className="space-y-1.5 border-t border-[#e8e4dd] pt-2 text-xs text-[#4e453d]">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-medium text-[#33210d]">{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Estimated Tax (8.25%)</span>
                  <span className="font-medium text-[#33210d]">{formatPrice(tax)}</span>
                </div>
                {orderType === 'delivery' && (
                  <div className="flex justify-between">
                    <span>Delivery Fee</span>
                    <span className="font-medium text-[#33210d]">{formatPrice(deliveryFee)}</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-[#e8e4dd] pt-2 text-base font-bold text-[#33210d]">
                  <span>Total</span>
                  <span className="text-[#4b3621]">{formatPrice(total)}</span>
                </div>
              </div>

              {/* Proceed Button */}
              <Link
                href="/checkout"
                onClick={() => setIsCartOpen(false)}
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#4b3621] py-3.5 font-bold text-[#efe0cd] shadow-lg shadow-[rgba(75,54,33,0.25)] transition hover:bg-[#33210d]"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
