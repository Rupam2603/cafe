'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { Camera, Sparkles } from 'lucide-react';

export default function GalleryPage() {
  const [filter, setFilter] = useState<string>('all');

  const galleryImages = [
    { id: 1, title: 'Roastery Interior', category: 'interior', url: 'https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&w=800&q=80' },
    { id: 2, title: 'Pour Over Extraction', category: 'coffee', url: 'https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?auto=format&fit=crop&w=800&q=80' },
    { id: 3, title: 'Almond Croissant Laminating', category: 'bakery', url: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=800&q=80' },
    { id: 4, title: 'Outdoor Garden Terrace', category: 'interior', url: 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=800&q=80' },
    { id: 5, title: 'Uji Matcha Ceremonial Whisk', category: 'coffee', url: 'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?auto=format&fit=crop&w=800&q=80' },
    { id: 6, title: 'Poached Egg Avocado Tartine', category: 'food', url: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=800&q=80' },
    { id: 7, title: 'Evening Jazz & Tasting', category: 'events', url: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=800&q=80' },
    { id: 8, title: 'Dark Chocolate Ganache Tart', category: 'bakery', url: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=800&q=80' },
  ];

  const filtered = filter === 'all' ? galleryImages : galleryImages.filter((img) => img.category === filter);

  return (
    <div className="min-h-screen bg-stone-50 dark:bg-stone-950 py-16 px-4 sm:px-6 lg:px-8 space-y-10">
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
          <Camera className="w-4 h-4" />
          Atmosphere & Moments
        </div>
        <h1 className="font-serif text-4xl sm:text-5xl font-bold text-stone-900 dark:text-stone-100">
          Photo & Space Gallery
        </h1>
        <p className="text-stone-600 dark:text-stone-400 text-sm">
          Take a visual tour through our roastery floor, garden terrace, and handcrafted delicacies.
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center justify-center gap-2 overflow-x-auto pb-2">
        {['all', 'interior', 'coffee', 'bakery', 'food', 'events'].map((cat) => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold capitalize transition ${
              filter === cat
                ? 'bg-amber-500 text-stone-950 font-bold shadow'
                : 'bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-stone-600 dark:text-stone-400 hover:border-amber-500/40'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Masonry Grid */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {filtered.map((item) => (
          <div
            key={item.id}
            className="group relative h-72 rounded-3xl overflow-hidden shadow-md border border-stone-200 dark:border-stone-800 bg-stone-900 cursor-pointer"
          >
            <Image
              src={item.url}
              alt={item.title}
              fill
              className="object-cover group-hover:scale-110 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-stone-950/90 via-stone-950/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-5">
              <div>
                <span className="bg-amber-500/20 text-amber-300 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border border-amber-500/40 mb-1 inline-block">
                  {item.category}
                </span>
                <h3 className="font-serif text-lg font-bold text-white">{item.title}</h3>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
