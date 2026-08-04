'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Search, Filter, Plus, Coffee, X, Check, Clock, ArrowRight } from 'lucide-react';
import { useCart } from '@/components/providers/cart-provider';
import { formatPrice } from '@/lib/utils';
import { fetchMenuItems, type MenuItem } from '@/lib/api';
import { AuraHeader } from '@/components/aura/aura-header';
import { AuraFooter } from '@/components/aura/aura-footer';

/** Menu page imagery from the "Aura Cafe — Brewing Moments" design kit. */
const LATTE_IMG =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuDJMYM1_eh2nP4OirCo_zSoyQmBr9sdGcGgDtvHMfYFtnXUGp2Nv-ZoMm3JIvNPetk2wDEInpHBQLkwtbKBAXfe-BW2aCq3nqAlQ68CAnUBZ3U0B2QFuJ9lYfZVcAcXmwa-2IPs_0N4T-M4MTjPtgqRvbnGWv0lbQ22pDgS0LXtev7ObguNkUDn-oKl54M2A0qkxfwZqOe81AvObALsUkl9GcWKug0GsrI5xF2AvQfKHteP9imfT9uVoQ';
const BREW_IMG =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuBQQQ_WfKvhmoIZNgkEUqyVDHDoOGAP-27FvEb7bU0nJhtE2leIwrdRAUF0ITVWwRqmdGlsT7CChaROOrdp0Uc4IfsOTRzZvq1woXcd0-iUwtlGiQsf9qeMCp_VHRBHcRKZbciq6TrmRPSw0mgKjyScNl87gkTJq_HeWECLywqkWZJ9fAjTkEugQ5JgwTlX8UAeNqrHlacwyWY-fqqRajWbpx6cAz5Ua6fLn6QkaD9-d5s9XPl0HIHKug';

export default function MenuPage() {
  const { addItem } = useCart();
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedDietary, setSelectedDietary] = useState<string>('all');

  useEffect(() => {
    let cancelled = false;
    const load = async (attempt = 0) => {
      const items = await fetchMenuItems();
      if (cancelled) return;
      // Retry briefly to ride out transient dev-mode request aborts.
      if (items.length === 0 && attempt < 2) {
        setTimeout(() => load(attempt + 1), 400);
        return;
      }
      setMenuItems(items);
    };
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  // Item detail dialog modal state
  const [activeItem, setActiveItem] = useState<MenuItem | null>(null);
  const [sizeOption, setSizeOption] = useState<'Regular' | 'Large' | 'Extra Large'>('Regular');
  const [milkOption, setMilkOption] = useState<'Whole' | 'Oat Milk (+ ₹80)' | 'Almond Milk (+ ₹80)' | 'None'>('Whole');
  const [sweetness, setSweetness] = useState<'Standard' | 'Less Sweet' | 'Extra Sweet'>('Standard');
  const [quantity, setQuantity] = useState<number>(1);
  const [specialInstructions, setSpecialInstructions] = useState<string>('');

  const categories = [
    { id: 'all', label: 'All Items' },
    { id: 'coffee', label: 'Specialty Coffee' },
    { id: 'tea', label: 'Tea & Cold Brew' },
    { id: 'bakery', label: 'Artisanal Bakery' },
    { id: 'mains', label: 'Brunch & Mains' },
    { id: 'desserts', label: 'Gourmet Desserts' },
  ];

  const dietaryFilters = [
    { id: 'all', label: 'All Diets' },
    { id: 'vegan', label: 'Vegan' },
    { id: 'gluten-free', label: 'Gluten-Free' },
    { id: 'vegetarian', label: 'Vegetarian' },
    { id: 'organic', label: 'Organic' },
  ];

  const filteredItems = useMemo(() => {
    return menuItems.filter((item) => {
      const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
      const matchesQuery =
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesDietary =
        selectedDietary === 'all' || (item.dietary ?? '').toLowerCase().includes(selectedDietary);
      return matchesCategory && matchesQuery && matchesDietary;
    });
  }, [menuItems, selectedCategory, searchQuery, selectedDietary]);

  const handleOpenCustomizer = (item: MenuItem) => {
    setActiveItem(item);
    setSizeOption('Regular');
    setMilkOption('Whole');
    setSweetness('Standard');
    setQuantity(1);
    setSpecialInstructions('');
  };

  const handleConfirmAddToCart = () => {
    if (!activeItem) return;
    addItem({
      menuItemId: activeItem.id,
      name: activeItem.name,
      price: activeItem.price,
      image: activeItem.image,
      quantity,
      options: {
        size: sizeOption,
        milk: milkOption,
        sweetness,
        notes: specialInstructions,
      },
    });
    setActiveItem(null);
  };

  return (
    <div className="aura-home min-h-screen bg-[#fcf9f4] text-[#1c1c19]">
      <AuraHeader />

      {/* Hero — Our Offerings */}
      <section className="relative h-[60vh] min-h-[500px] w-full overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${LATTE_IMG})` }}
        />
        <div className="absolute inset-0 bg-[#4b3621]/40 mix-blend-multiply" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#fcf9f4]/20 via-transparent to-[#fcf9f4]" />
        <div className="relative z-10 flex h-full items-center justify-center px-5">
          <div className="max-w-2xl rounded-xl border border-white/60 bg-[rgba(252,249,244,0.88)] p-8 text-center shadow-[0_20px_60px_rgba(75,54,33,0.28)] backdrop-blur-[12px] md:p-12">
            <h1 className="aura-display text-4xl font-bold tracking-tight text-[#33210d] md:text-5xl">
              Our Offerings
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-[#4e453d] md:text-base">
              Crafted with intention, served with warmth. Every item on our menu is
              built around ethically sourced beans, seasonal produce, and uncompromised passion.
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto w-full max-w-[1280px] space-y-8 px-5 py-14 md:px-16">

        {/* Search & Filters */}
        <div className="space-y-5">
          {/* Search Bar & Diet Selector */}
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7a7065]" />
              <input
                type="text"
                placeholder="Search coffee, pastries, mains..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-lg border border-[#d2c4ba] bg-[#f6f3ee] py-2.5 pl-10 pr-4 text-sm text-[#1c1c19] placeholder:text-[#7a7065] transition focus:border-[#33210d] focus:outline-none focus:ring-2 focus:ring-[#4b3621]/20"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7a7065] hover:text-[#33210d]"
                  aria-label="Clear search"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Dietary Tags */}
            <div className="flex w-full items-center gap-2 overflow-x-auto pb-2 sm:w-auto sm:pb-0">
              <Filter className="h-4 w-4 shrink-0 text-[#4b3621]" />
              {dietaryFilters.map((diet) => (
                <button
                  key={diet.id}
                  onClick={() => setSelectedDietary(diet.id)}
                  className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                    selectedDietary === diet.id
                      ? 'bg-[#4b3621] font-bold text-[#efe0cd]'
                      : 'border border-[#d2c4ba] bg-[#f6f3ee] text-[#4e453d] hover:border-[#4b3621]'
                  }`}
                >
                  {diet.label}
                </button>
              ))}
            </div>
          </div>

          {/* Category Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto border-b border-[#e8e4dd] pb-3">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                  selectedCategory === cat.id
                    ? 'bg-[#4b3621] text-[#efe0cd] shadow-sm'
                    : 'text-[#4e453d] hover:bg-[#f0ede9]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Menu Items Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.length === 0 ? (
            <div className="col-span-full space-y-3 py-16 text-center">
              <Coffee className="mx-auto h-12 w-12 text-[#b9a98f]" />
              <h3 className="aura-display text-xl font-bold text-[#33210d]">No menu items found</h3>
              <p className="text-sm text-[#4e453d]">Try adjusting your search query or dietary filter.</p>
              <button
                onClick={() => {
                  setSelectedCategory('all');
                  setSearchQuery('');
                  setSelectedDietary('all');
                }}
                className="rounded-lg bg-[#4b3621] px-4 py-2 text-xs font-semibold text-[#efe0cd]"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            filteredItems.map((item) => (
              <div
                key={item.id}
                className="group flex flex-col justify-between overflow-hidden rounded-xl bg-[#f0ede9] shadow-[0_10px_30px_-10px_rgba(75,54,33,0.08)] transition-all duration-300 hover:shadow-[0_20px_40px_-12px_rgba(75,54,33,0.18)]"
              >
                <div>
                  {/* Image */}
                  <div
                    onClick={() => handleOpenCustomizer(item)}
                    className="relative h-52 w-full cursor-pointer overflow-hidden bg-[#ebe8e3]"
                  >
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="(max-width: 639px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute left-3 top-3 flex flex-wrap gap-1">
                      {String(item?.dietary ?? '')
                        .split(',')
                        .map((tag) => tag.trim())
                        .filter(Boolean)
                        .map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full bg-[#d5e9bf] px-2 py-0.5 text-[10px] font-bold text-[#1a290d]"
                          >
                            {tag}
                          </span>
                        ))}
                    </div>
                  </div>

                  {/* Content */}
                  <div className="space-y-2 p-5">
                    <div className="flex items-start justify-between gap-2">
                      <h3
                        onClick={() => handleOpenCustomizer(item)}
                        className="aura-display cursor-pointer text-lg font-bold text-[#33210d] transition hover:text-[#4b3621]"
                      >
                        {item.name}
                      </h3>
                      <span className="text-base font-bold text-[#33210d]">
                        {formatPrice(item.price)}
                      </span>
                    </div>
                    <p className="line-clamp-2 text-xs leading-relaxed text-[#4e453d]">
                      {item.description}
                    </p>
                  </div>
                </div>

                {/* Footer Action */}
                <div className="mt-2 flex items-center justify-between border-t border-[#e8e4dd] p-5 pt-4">
                  <span className="flex items-center gap-1 text-[11px] text-[#7a7065]">
                    <Clock className="h-3 w-3 text-[#4b3621]" />
                    {item.prepTime || 'Fresh'}
                  </span>

                  <button
                    onClick={() => handleOpenCustomizer(item)}
                    className="flex items-center gap-1.5 rounded-lg bg-[#4b3621] px-4 py-2 text-xs font-bold text-[#efe0cd] transition hover:bg-[#33210d] active:scale-95"
                  >
                    <Plus className="h-4 w-4 stroke-[3]" />
                    <span>Customize & Add</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Item Customization Modal Dialog */}
      {activeItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#33210d]/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg overflow-hidden rounded-xl border border-[#e8e4dd] bg-[#fcf9f4] shadow-2xl">
            {/* Modal Header */}
            <div className="relative h-48 w-full bg-[#33210d]">
              <Image src={activeItem.image} alt={activeItem.name} fill sizes="(max-width: 640px) 100vw, 512px" className="object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1c1c19]/80 via-[#1c1c19]/30 to-transparent" />
              <button
                onClick={() => setActiveItem(null)}
                className="absolute right-4 top-4 rounded-full bg-[#1c1c19]/60 p-2 text-[#efe0cd] transition hover:text-white"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
              <div className="absolute bottom-4 left-6 right-6">
                <h3 className="aura-display text-2xl font-bold text-white">{activeItem.name}</h3>
                <p className="text-lg font-bold text-[#bd9f83]">{formatPrice(activeItem.price)}</p>
              </div>
            </div>

            {/* Customization Options */}
            <div className="max-h-[60vh] space-y-5 overflow-y-auto p-6">
              <p className="text-xs leading-relaxed text-[#4e453d]">
                {activeItem.description}
              </p>

              {/* Size Choice */}
              {['coffee', 'tea'].includes(activeItem.category) && (
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-[#33210d]">
                    Select Size
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['Regular', 'Large', 'Extra Large'] as const).map((size) => (
                      <button
                        key={size}
                        onClick={() => setSizeOption(size)}
                        className={`rounded-lg border py-2 text-xs font-semibold transition ${
                          sizeOption === size
                            ? 'border-[#4b3621] bg-[#4b3621] text-[#efe0cd]'
                            : 'border-[#d2c4ba] bg-[#f6f3ee] text-[#4e453d] hover:border-[#4b3621]'
                        }`}
                      >
                        {size}
                        {size === 'Large' && ' (+₹75)'}
                        {size === 'Extra Large' && ' (+₹125)'}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Milk Option */}
              {['coffee', 'tea'].includes(activeItem.category) && (
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-[#33210d]">
                    Milk Option
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {(['Whole', 'Oat Milk (+ ₹80)', 'Almond Milk (+ ₹80)', 'None'] as const).map((milk) => (
                      <button
                        key={milk}
                        onClick={() => setMilkOption(milk)}
                        className={`rounded-lg border px-3 py-2 text-left text-xs font-semibold transition ${
                          milkOption === milk
                            ? 'border-[#4b3621] bg-[#4b3621] text-[#efe0cd]'
                            : 'border-[#d2c4ba] bg-[#f6f3ee] text-[#4e453d] hover:border-[#4b3621]'
                        }`}
                      >
                        {milk}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Quantity */}
              <div className="flex items-center justify-between border-t border-[#e8e4dd] pt-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#33210d]">
                  Quantity
                </span>
                <div className="flex items-center rounded-lg border border-[#d2c4ba] bg-[#f6f3ee] p-1">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-2.5 py-1 font-bold text-[#4e453d]"
                    aria-label="Decrease quantity"
                  >
                    -
                  </button>
                  <span className="px-3 text-xs font-bold text-[#33210d]">{quantity}</span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="px-2.5 py-1 font-bold text-[#4e453d]"
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-between border-t border-[#e8e4dd] bg-[#f6f3ee] p-5">
              <button
                onClick={() => setActiveItem(null)}
                className="text-xs font-semibold text-[#4e453d] hover:text-[#33210d]"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmAddToCart}
                className="flex items-center gap-2 rounded-lg bg-[#4b3621] px-6 py-3 text-xs font-bold text-[#efe0cd] shadow-lg transition hover:bg-[#33210d] active:scale-95"
              >
                <Check className="h-4 w-4" />
                <span>Add to Cart ({formatPrice(activeItem.price * quantity)})</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* The Art of the Brew */}
      <section className="bg-[#f0ede9]">
        <div className="mx-auto grid w-full max-w-[1280px] grid-cols-1 items-center gap-12 px-5 py-20 md:px-16 lg:grid-cols-2">
          <div className="relative aspect-[4/3] overflow-hidden rounded-xl">
            <Image
              src={BREW_IMG}
              alt="The pour-over ritual"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.08em] text-[#675d4e]">
              The Art of the Brew
            </span>
            <h2 className="aura-display mt-3 text-3xl font-bold tracking-tight text-[#33210d] md:text-4xl">
              Precision in Every Pour
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#4e453d]">
              From a 1:16 ratio to a 205°F bloom, our baristas treat each pour-over
              as a measured ritual. The result is a bright, floral cup that lets the
              terroir of the bean speak.
            </p>
            <Link
              href="/about"
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#4b3621] px-6 py-3 text-xs font-semibold uppercase tracking-[0.06em] text-[#efe0cd] transition hover:bg-[#33210d]"
            >
              Learn about our sourcing
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <AuraFooter />
    </div>
  );
}
