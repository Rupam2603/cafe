'use client';

import React, { useState } from 'react';
import { Package, AlertTriangle, Plus, RefreshCw, CheckCircle2 } from 'lucide-react';
import { INITIAL_INVENTORY } from '@/lib/seed-data';
import { formatPrice } from '@/lib/utils';

export default function AdminInventoryPage() {
  const [inventory, setInventory] = useState<any[]>(INITIAL_INVENTORY);

  const handleRestock = (id: string, amount: number) => {
    setInventory((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, stockQuantity: item.stockQuantity + amount }
          : item
      )
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-800 pb-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-white">Inventory & Raw Material Stock</h1>
          <p className="text-xs text-stone-400">Track bean weight, dairy supply, packaging, and reorder thresholds.</p>
        </div>
      </div>

      <div className="p-6 rounded-3xl bg-stone-900 border border-stone-800 space-y-4">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-stone-800 text-stone-400 uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">Ingredient / Item</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Current Stock</th>
                <th className="py-3 px-4">Min Threshold</th>
                <th className="py-3 px-4">Cost / Unit</th>
                <th className="py-3 px-4">Supplier</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-800">
              {inventory.map((item) => {
                const isLow = item.stockQuantity <= item.minThreshold;
                return (
                  <tr key={item.id} className="hover:bg-stone-950/50 transition">
                    <td className="py-3 px-4 font-bold text-white flex items-center gap-2">
                      {isLow && <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />}
                      <span>{item.name}</span>
                    </td>
                    <td className="py-3 px-4 capitalize text-stone-400">{item.category}</td>
                    <td className="py-3 px-4 font-extrabold text-stone-100">
                      <span className={isLow ? 'text-red-400 font-extrabold' : 'text-emerald-400'}>
                        {item.stockQuantity} {item.unit}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-stone-400">{item.minThreshold} {item.unit}</td>
                    <td className="py-3 px-4 font-bold text-amber-400">{formatPrice(item.costPerUnit)}</td>
                    <td className="py-3 px-4 text-stone-400">{item.supplier}</td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => handleRestock(item.id, 10)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-stone-950 font-bold text-[11px] transition"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Restock +10</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
