'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

export type Language = 'en' | 'hi';

/** Site chrome strings translated across the main UI (nav, footer, CTAs). */
const translations = {
  en: {
    nav: {
      home: 'Home',
      menu: 'Menu',
      about: 'Story & Craft',
      gallery: 'Gallery',
      reservations: 'Reservations',
      contact: 'Contact',
      orderNow: 'Order Now',
      account: 'Account',
      openCart: 'Open Cart',
    },
    footer: {
      explore: 'Explore Aura',
      legal: 'Legal',
      visitUs: 'Visit Us',
      hours: 'Hours & Service',
      rights: 'All Rights Reserved.',
      madeInIndia: 'Made in India',
      artisanalMenu: 'Artisanal Menu',
      roastingPhilosophy: 'Our Roasting Philosophy',
      tableReservations: 'Table Reservations',
      clubRewards: 'Aura Club & Rewards',
      giftCards: 'Digital Gift Cards',
      photoGallery: 'Photo & Event Gallery',
      privacyPolicy: 'Privacy Policy',
      terms: 'Terms of Service',
      refundPolicy: 'Refund Policy',
      deliveryPolicy: 'Delivery Policy',
    },
    common: {
      browseMenu: 'Browse Menu',
      addToCart: 'Add to Cart',
      continueCheckout: 'Continue to Checkout',
      emptyCart: 'Your cart is empty',
    },
  },
  hi: {
    nav: {
      home: 'होम',
      menu: 'मेन्यू',
      about: 'कहानी और शिल्प',
      gallery: 'गैलरी',
      reservations: 'रिज़र्वेशन',
      contact: 'संपर्क',
      orderNow: 'अभी ऑर्डर करें',
      account: 'खाता',
      openCart: 'कार्ट खोलें',
    },
    footer: {
      explore: 'औरा एक्सप्लोर करें',
      legal: 'कानूनी',
      visitUs: 'हमसे मिलें',
      hours: 'समय और सेवा',
      rights: 'सर्वाधिकार सुरक्षित।',
      madeInIndia: 'मेड इन इंडिया',
      artisanalMenu: 'आर्टिसनल मेन्यू',
      roastingPhilosophy: 'हमारा रोस्टिंग दर्शन',
      tableReservations: 'टेबल रिज़र्वेशन',
      clubRewards: 'औरा क्लब और रिवॉर्ड्स',
      giftCards: 'डिजिटल गिफ्ट कार्ड',
      photoGallery: 'फोटो और इवेंट गैलरी',
      privacyPolicy: 'गोपनीयता नीति',
      terms: 'सेवा की शर्तें',
      refundPolicy: 'रिफंड नीति',
      deliveryPolicy: 'डिलीवरी नीति',
    },
    common: {
      browseMenu: 'मेन्यू देखें',
      addToCart: 'कार्ट में जोड़ें',
      continueCheckout: 'चेकआउट पर जाएं',
      emptyCart: 'आपकी कार्ट खाली है',
    },
  },
} as const;

export type TranslationKey = typeof translations.en;
type DeepKeys<T> = {
  [K in keyof T]: T[K] extends object ? `${K & string}.${DeepKeys<T[K]>}` : K & string;
}[keyof T];

export type TKey = DeepKeys<TranslationKey>;

function getNested(obj: unknown, key: string): string {
  return key.split('.').reduce<unknown>((acc, part) => {
    if (acc && typeof acc === 'object' && part in (acc as Record<string, unknown>)) {
      return (acc as Record<string, unknown>)[part];
    }
    return undefined;
  }, obj) as string;
}

interface I18nContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  t: (key: TKey) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

const STORAGE_KEY = 'aura_language';

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>('en');

  // Hydrate from localStorage after mount (SSR-safe).
  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored === 'en' || stored === 'hi') setLanguageState(stored);
    } catch {
      /* ignore */
    }
  }, []);

  // Keep <html lang> in sync + persist preference.
  useEffect(() => {
    document.documentElement.lang = language;
    try {
      window.localStorage.setItem(STORAGE_KEY, language);
    } catch {
      /* ignore */
    }
  }, [language]);

  const setLanguage = (lang: Language) => setLanguageState(lang);
  const toggleLanguage = () =>
    setLanguageState((prev) => (prev === 'en' ? 'hi' : 'en'));

  const t = (key: TKey) => {
    const dict = translations[language];
    const value = getNested(dict, key);
    return value || getNested(translations.en, key) || key;
  };

  return (
    <I18nContext.Provider value={{ language, setLanguage, toggleLanguage, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used within a LanguageProvider');
  return ctx;
}

/**
 * Compact EN / हिंदी toggle for the site headers.
 */
export function LanguageToggle({ className = '' }: { className?: string }) {
  const { language, setLanguage } = useI18n();
  return (
    <div
      className={`inline-flex items-center rounded-full border border-[#e8e4dd] bg-[#f0ede9] p-0.5 text-[11px] font-semibold ${className}`}
      role="group"
      aria-label="Language / भाषा"
    >
      <button
        type="button"
        onClick={() => setLanguage('en')}
        aria-pressed={language === 'en'}
        className={`rounded-full px-2.5 py-1 transition ${
          language === 'en' ? 'bg-[#4b3621] text-[#efe0cd]' : 'text-[#4e453d] hover:text-[#33210d]'
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLanguage('hi')}
        aria-pressed={language === 'hi'}
        className={`rounded-full px-2.5 py-1 transition ${
          language === 'hi' ? 'bg-[#4b3621] text-[#efe0cd]' : 'text-[#4e453d] hover:text-[#33210d]'
        }`}
      >
        हिंदी
      </button>
    </div>
  );
}
