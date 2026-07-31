'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Plus, ArrowRight, Flame, Clock } from 'lucide-react';
import { useCart } from '../providers/cart-provider';
import { formatPrice } from '@/lib/utils';
import { fetchMenuItems, type MenuItem } from '@/lib/api';

/**
 * Featured Items Section
 * Shows a curated selection of featured menu items with add-to-cart functionality
 * Fetches data on mount and filters for featured items
 */
export function FeaturedItems() {
  const { addItem } = useCart();
  const [featured, setFeatured] = useState<MenuItem[]>([]);

  // Load featured items on mount
  useEffect(() => {
    // Using .then/.catch instead of async/await for this simple case
    // Keeps the effect cleanup straightforward
    fetchMenuItems()
      .then((items) => {
        // Defensive: ensure we got an array and filter out any null/undefined
        const safeItems = Array.isArray(items) ? items.filter(Boolean) : [];
        // Only show items marked as featured
        setFeatured(safeItems.filter((item) => item?.featured));
      })
      .catch(() => {
        // Silent fail - component will just show empty state
        // Error is logged in the API layer
        setFeatured([]);
      });
  }, []);

  // Type guard to filter out any falsy items
  const safeFeatured = featured.filter((item): item is MenuItem => Boolean(item));

  // If no featured items, don't render anything
  if (safeFeatured.length === 0) {
    return null;
  }

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-stone-100 dark:bg-stone-900/60">
      <div className="max-w-7xl mx-auto space-y-12">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#96732C] dark:text-amber-400 mb-2">
              <Flame className="w-4 h-4 fill-current" />
              Favorites for Indian Taste
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900 dark:text-stone-100">
              Comforting classics for chai breaks, brunches, and family gatherings
            </h2>
            <p className="mt-3 text-sm text-stone-600 dark:text-stone-400 max-w-2xl">
              A mix of café staples and familiar comfort flavors made for everyday indulgence and special celebrations.
            </p>
          </div>

          {/* View All Link */}
          <Link
            href="/menu"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#96732C] dark:text-amber-400 hover:text-[#B08D3E] transition"
          >
            <span>See the Full Menu</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Grid of Featured Items */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {safeFeatured.map((item) => {
            // Parse dietary tags from comma-separated string
            // This is a simple approach - could be improved with a proper enum/type
            const dietaryTags = String(item?.dietary ?? '')
              .split(',')
              .map((tag) => tag.trim())
              .filter(Boolean);

            return (
              <div
                key={item.id}
                className="group rounded-3xl bg-white dark:bg-stone-800/90 border border-stone-200 dark:border-stone-700/60 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col"
              >
                {/* Image Container */}
                <div className="relative h-60 w-full overflow-hidden bg-stone-100 dark:bg-stone-900">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  
                  {/* Dietary badges - top left */}
                  {dietaryTags.length > 0 && (
                    <div className="absolute top-4 left-4 flex flex-wrap gap-1.5">
                      {dietaryTags.map((tag) => (
                        <span
                          key={tag}
                          className="bg-stone-950/80 backdrop-blur-md text-amber-300 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border border-amber-500/30"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Prep time badge - bottom right */}
                  {item.prepTime && (
                    <div className="absolute bottom-4 right-4 bg-stone-950/75 backdrop-blur-xs text-stone-200 text-xs px-2.5 py-1 rounded-lg flex items-center gap-1">
                      <Clock className="w-3 h-3 text-amber-400" />
                      <span>{item.prepTime}</span>
                    </div>
                  )}
                </div>

                {/* Card Body */}
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    {/* Name and Price */}
                    <div className="flex justify-between items-start gap-2 mb-2">
                      <h3 className="font-serif text-xl font-bold text-stone-900 dark:text-stone-100 group-hover:text-[#B08D3E] transition-colors">
                        {item.name}
                      </h3>
                      <span className="font-sans text-lg font-extrabold text-[#96732C] dark:text-amber-400">
                        {formatPrice(item.price)}
                      </span>
                    </div>
                    
                    {/* Description - truncated to 2 lines */}
                    <p className="text-sm text-stone-600 dark:text-stone-300 line-clamp-2 leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  {/* Footer: Category + Add Button */}
                  <div className="pt-4 border-t border-stone-100 dark:border-stone-700/60 flex items-center justify-between">
                    <span className="text-xs text-stone-400 font-medium capitalize">
                      Category: {item.category}
                    </span>

                    <button
                      onClick={() =>
                        addItem({
                          menuItemId: item.id,
                          name: item.name,
                          price: item.price,
                          image: item.image,
                          quantity: 1,
                          // Default options - user can customize in cart drawer
                          options: { size: 'Regular', milk: 'Whole' },
                        })
                      }
                      className="flex items-center gap-1.5 bg-[#C9A24B] hover:bg-[#B08D3E] dark:bg-amber-500 dark:hover:bg-amber-600 text-white dark:text-stone-950 font-semibold text-xs px-4 py-2.5 rounded-xl transition shadow-xs"
                    >
                      <Plus className="w-4 h-4 stroke-[3]" />
                      <span>Add to Order</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
