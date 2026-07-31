'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { Search, Filter, Plus, Coffee, Sparkles, X, Check, Clock } from 'lucide-react';
import { useCart } from '@/components/providers/cart-provider';
import { formatPrice } from '@/lib/utils';
import { fetchMenuItems, type MenuItem } from '@/lib/api';

export default function MenuPage() {
  const { addItem } = useCart();
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedDietary, setSelectedDietary] = useState<string>('all');

  useEffect(() => {
    fetchMenuItems()
      .then((items) => setMenuItems(items))
      .catch(() => setMenuItems([]));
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
    <div className="min-h-screen bg-stone-50 dark:bg-stone-950 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header Title */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 bg-amber-500/10 border border-amber-500/30 px-3.5 py-1 rounded-full text-xs font-semibold text-amber-600 dark:text-amber-400">
            <Sparkles className="w-3.5 h-3.5" />
            <span>ARTISANAL ROASTS & FRESHLY BAKED DAILY</span>
          </div>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold text-stone-900 dark:text-stone-100">
            Our Menu & Roastery Offerings
          </h1>
          <p className="text-stone-600 dark:text-stone-400 text-sm sm:text-base">
            Every item is crafted with premium ingredients, precision temperature control, and uncompromised passion.
          </p>
        </div>

        {/* Search & Category Filter Section */}
        <div className="space-y-4">
          {/* Search Bar & Diet Selector */}
          <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
              <input
                type="text"
                placeholder="Search coffee, pastries, mains..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Dietary Tags */}
            <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-2 sm:pb-0">
              <Filter className="w-4 h-4 text-amber-500 shrink-0" />
              {dietaryFilters.map((diet) => (
                <button
                  key={diet.id}
                  onClick={() => setSelectedDietary(diet.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition ${
                    selectedDietary === diet.id
                      ? 'bg-amber-500 text-stone-950 font-bold'
                      : 'bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-stone-600 dark:text-stone-400 hover:border-amber-500/40'
                  }`}
                >
                  {diet.label}
                </button>
              ))}
            </div>
          </div>

          {/* Category Tabs */}
          <div className="flex items-center gap-2 border-b border-stone-200 dark:border-stone-800 overflow-x-auto pb-3">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition ${
                  selectedCategory === cat.id
                    ? 'bg-stone-900 text-white dark:bg-amber-500 dark:text-stone-950 shadow-sm'
                    : 'text-stone-600 dark:text-stone-400 hover:bg-stone-200/60 dark:hover:bg-stone-900'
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
            <div className="col-span-full py-16 text-center space-y-3">
              <Coffee className="w-12 h-12 text-stone-400 mx-auto" />
              <h3 className="font-serif text-xl font-bold text-stone-800 dark:text-stone-200">No menu items found</h3>
              <p className="text-sm text-stone-500">Try adjusting your search query or dietary filter.</p>
              <button
                onClick={() => {
                  setSelectedCategory('all');
                  setSearchQuery('');
                  setSelectedDietary('all');
                }}
                className="bg-amber-600 text-white text-xs font-semibold px-4 py-2 rounded-xl"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            filteredItems.map((item) => (
              <div
                key={item.id}
                className="group rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  {/* Image */}
                  <div
                    onClick={() => handleOpenCustomizer(item)}
                    className="relative h-52 w-full overflow-hidden bg-stone-100 dark:bg-stone-950 cursor-pointer"
                  >
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-3 left-3 flex flex-wrap gap-1">
                      {String(item?.dietary ?? '')
                        .split(',')
                        .map((tag) => tag.trim())
                        .filter(Boolean)
                        .map((tag) => (
                          <span
                            key={tag}
                            className="bg-stone-950/80 backdrop-blur-xs text-amber-300 text-[10px] font-bold px-2 py-0.5 rounded-full border border-amber-500/20"
                          >
                            {tag}
                          </span>
                        ))}
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-5 space-y-2">
                    <div className="flex justify-between items-start gap-2">
                      <h3
                        onClick={() => handleOpenCustomizer(item)}
                        className="font-serif text-lg font-bold text-stone-900 dark:text-stone-100 hover:text-amber-600 dark:hover:text-amber-400 cursor-pointer transition"
                      >
                        {item.name}
                      </h3>
                      <span className="font-extrabold text-amber-600 dark:text-amber-400 text-base">
                        {formatPrice(item.price)}
                      </span>
                    </div>
                    <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed line-clamp-2">
                      {item.description}
                    </p>
                  </div>
                </div>

                {/* Footer Action */}
                <div className="p-5 pt-0 flex items-center justify-between border-t border-stone-100 dark:border-stone-800/80 mt-2">
                  <span className="text-[11px] text-stone-400 flex items-center gap-1">
                    <Clock className="w-3 h-3 text-amber-400" />
                    {item.prepTime || 'Fresh'}
                  </span>

                  <button
                    onClick={() => handleOpenCustomizer(item)}
                    className="flex items-center gap-1.5 bg-amber-500 hover:bg-amber-600 text-stone-950 font-bold text-xs px-4 py-2 rounded-xl transition shadow"
                  >
                    <Plus className="w-4 h-4 stroke-[3]" />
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
        <div className="fixed inset-0 z-50 bg-stone-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="relative h-48 w-full bg-stone-950">
              <Image src={activeItem.image} alt={activeItem.name} fill className="object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/40 to-transparent" />
              <button
                onClick={() => setActiveItem(null)}
                className="absolute top-4 right-4 p-2 rounded-full bg-stone-950/70 text-stone-300 hover:text-white transition"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="absolute bottom-4 left-6 right-6">
                <h3 className="font-serif text-2xl font-bold text-white">{activeItem.name}</h3>
                <p className="text-amber-400 font-extrabold text-lg">{formatPrice(activeItem.price)}</p>
              </div>
            </div>

            {/* Customization Options */}
            <div className="p-6 space-y-5 max-h-[60vh] overflow-y-auto">
              <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
                {activeItem.description}
              </p>

              {/* Size Choice */}
              {['coffee', 'tea'].includes(activeItem.category) && (
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300">
                    Select Size
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['Regular', 'Large', 'Extra Large'] as const).map((size) => (
                      <button
                        key={size}
                        onClick={() => setSizeOption(size)}
                        className={`py-2 rounded-xl text-xs font-semibold border transition ${
                          sizeOption === size
                            ? 'bg-amber-500 text-stone-950 border-amber-500'
                            : 'border-stone-200 dark:border-stone-800 text-stone-700 dark:text-stone-300 hover:border-amber-500/40'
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
                  <label className="text-xs font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300">
                    Milk Option
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {(['Whole', 'Oat Milk (+ ₹80)', 'Almond Milk (+ ₹80)', 'None'] as const).map((milk) => (
                      <button
                        key={milk}
                        onClick={() => setMilkOption(milk)}
                        className={`py-2 px-3 rounded-xl text-xs font-semibold border text-left transition ${
                          milkOption === milk
                            ? 'bg-amber-500 text-stone-950 border-amber-500'
                            : 'border-stone-200 dark:border-stone-800 text-stone-700 dark:text-stone-300 hover:border-amber-500/40'
                        }`}
                      >
                        {milk}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Quantity */}
              <div className="flex items-center justify-between pt-2 border-t border-stone-100 dark:border-stone-800">
                <span className="text-xs font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300">
                  Quantity
                </span>
                <div className="flex items-center border border-stone-200 dark:border-stone-800 rounded-xl bg-stone-100 dark:bg-stone-950 p-1">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-2.5 py-1 text-stone-700 dark:text-stone-300 font-bold"
                  >
                    -
                  </button>
                  <span className="px-3 text-xs font-bold text-amber-500">{quantity}</span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="px-2.5 py-1 text-stone-700 dark:text-stone-300 font-bold"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-5 border-t border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950 flex items-center justify-between">
              <button
                onClick={() => setActiveItem(null)}
                className="text-xs font-semibold text-stone-500 hover:text-stone-800 dark:hover:text-stone-200"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmAddToCart}
                className="flex items-center gap-2 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-700 hover:to-amber-600 text-white font-bold text-xs px-6 py-3 rounded-xl shadow-lg shadow-amber-600/20 transition"
              >
                <Check className="w-4 h-4" />
                <span>Add to Cart ({formatPrice(activeItem.price * quantity)})</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
