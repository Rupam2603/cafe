'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { Plus, Edit2, Trash2, CheckCircle2, XCircle, Search, X } from 'lucide-react';
import { INITIAL_MENU_ITEMS } from '@/lib/seed-data';
import { formatPrice } from '@/lib/utils';

export default function AdminMenuPage() {
  const [items, setItems] = useState<any[]>(INITIAL_MENU_ITEMS);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState<any>(null);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: 'coffee',
    image: 'https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?auto=format&fit=crop&w=1200&q=85',
    dietary: 'vegan',
    prepTime: '5 min',
    featured: false,
  });

  const handleSaveItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (editItem) {
      setItems((prev) =>
        prev.map((i) =>
          i.id === editItem.id
            ? { ...i, ...formData, price: parseFloat(formData.price) }
            : i
        )
      );
    } else {
      const newItem = {
        id: `m-${Date.now()}`,
        ...formData,
        price: parseFloat(formData.price),
        available: true,
      };
      setItems([newItem, ...items]);
    }
    setModalOpen(false);
    setEditItem(null);
  };

  const handleToggleAvailability = (id: string) => {
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, available: !i.available } : i))
    );
  };

  const handleDeleteItem = (id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const filtered = items.filter(
    (i) =>
      i.name.toLowerCase().includes(search.toLowerCase()) ||
      i.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#e8e4dd] pb-4">
        <div>
          <h1 className="aura-display text-3xl font-bold text-[#33210d]">Menu Item Management</h1>
          <p className="text-xs text-[#4e453d]">Create, edit, toggle availability, and set item pricing.</p>
        </div>

        <button
          onClick={() => {
            setEditItem(null);
            setFormData({
              name: '',
              description: '',
              price: '',
              category: 'coffee',
              image: 'https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?auto=format&fit=crop&w=1200&q=85',
              dietary: 'vegan',
              prepTime: '5 min',
              featured: false,
            });
            setModalOpen(true);
          }}
          className="flex items-center gap-2 bg-[#4b3621] hover:bg-[#33210d] text-[#efe0cd] font-bold text-xs px-4 py-2.5 rounded-xl shadow transition"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span>Add New Menu Item</span>
        </button>
      </div>

      {/* Filter & Table */}
      <div className="p-6 rounded-3xl bg-[#fcf9f4] border border-[#e8e4dd] shadow-sm space-y-4">
        <div className="relative max-w-xs">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#80756c]" />
          <input
            type="text"
            placeholder="Search items..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-[#f6f3ee] border border-[#d2c4ba] text-xs text-[#33210d] focus:outline-none"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#e8e4dd] text-[#7a7065] uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">Item</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Price</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e8e4dd]">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-[#f6f3ee] transition">
                  <td className="py-3 px-4 flex items-center gap-3">
                    <div className="relative w-10 h-10 rounded-lg overflow-hidden shrink-0 bg-[#e5e2dd]">
                      <Image src={item.image} alt={item.name} fill className="object-cover" />
                    </div>
                    <div>
                      <p className="font-bold text-[#33210d]">{item.name}</p>
                      <p className="text-[11px] text-[#7a7065] line-clamp-1">{item.description}</p>
                    </div>
                  </td>
                  <td className="py-3 px-4 capitalize text-[#4e453d]">{item.category}</td>
                  <td className="py-3 px-4 font-bold text-[#4b3621]">{formatPrice(item.price)}</td>
                  <td className="py-3 px-4">
                    <button
                      onClick={() => handleToggleAvailability(item.id)}
                      className={`px-2.5 py-1 rounded-full font-bold uppercase text-[10px] flex items-center gap-1 ${
                        item.available
                          ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20'
                          : 'bg-red-500/10 text-red-600 border border-red-500/20'
                      }`}
                    >
                      {item.available ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                      <span>{item.available ? 'In Stock' : 'Sold Out'}</span>
                    </button>
                  </td>
                  <td className="py-3 px-4 text-right space-x-2">
                    <button
                      onClick={() => {
                        setEditItem(item);
                        setFormData({
                          name: item.name,
                          description: item.description,
                          price: item.price.toString(),
                          category: item.category,
                          image: item.image,
                          dietary: item.dietary,
                          prepTime: item.prepTime || '5 min',
                          featured: item.featured,
                        });
                        setModalOpen(true);
                      }}
                      className="p-1.5 rounded-lg bg-[#f0ede9] hover:bg-[#e5e2dd] text-[#4e453d] transition"
                      title="Edit"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDeleteItem(item.id)}
                      className="p-1.5 rounded-lg bg-[#f0ede9] hover:bg-[#ffdad6] text-red-600 transition"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Dialog */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-[#33210d]/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#fcf9f4] border border-[#e8e4dd] rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b border-[#e8e4dd] pb-3">
              <h3 className="aura-display text-lg font-bold text-[#33210d]">
                {editItem ? 'Edit Menu Item' : 'Add New Item'}
              </h3>
              <button onClick={() => setModalOpen(false)} className="text-[#7a7065] hover:text-[#33210d]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveItem} className="space-y-4 text-xs">
              <div>
                <label className="block text-[#4e453d] uppercase font-semibold mb-1">Item Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#f6f3ee] border border-[#d2c4ba] text-[#33210d]"
                />
              </div>

              <div>
                <label className="block text-[#4e453d] uppercase font-semibold mb-1">Description</label>
                <textarea
                  required
                  rows={2}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#f6f3ee] border border-[#d2c4ba] text-[#33210d]"
                ></textarea>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#4e453d] uppercase font-semibold mb-1">Price ($ USD)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#f6f3ee] border border-[#d2c4ba] text-[#33210d]"
                  />
                </div>
                <div>
                  <label className="block text-[#4e453d] uppercase font-semibold mb-1">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#f6f3ee] border border-[#d2c4ba] text-[#33210d]"
                  >
                    <option value="coffee">Coffee</option>
                    <option value="tea">Tea</option>
                    <option value="bakery">Bakery</option>
                    <option value="mains">Mains</option>
                    <option value="desserts">Desserts</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[#4e453d] uppercase font-semibold mb-1">Image URL</label>
                <input
                  type="url"
                  required
                  value={formData.image}
                  onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#f6f3ee] border border-[#d2c4ba] text-[#33210d]"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-[#f0ede9] text-[#4e453d] font-semibold hover:bg-[#e5e2dd]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#4b3621] text-[#efe0cd] font-bold hover:bg-[#33210d]"
                >
                  Save Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
