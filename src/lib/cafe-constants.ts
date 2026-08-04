/**
 * Single source of truth for the Aura Cafe flagship location.
 * All addresses, the embedded Google Map, and "Get Directions"
 * links across the site reference these values so the information
 * stays consistent.
 */
export const CAFE_ADDRESS = {
  street: 'Garden Reach Road',
  locality: 'Serampore',
  region: 'Hooghly',
  state: 'West Bengal',
  postalCode: '712250',
  country: 'India',
};

export const CAFE_COORDS = {
  lat: 22.7331,
  lng: 88.3275,
};

/** Human-readable single-line address used in footers/overlays. */
export const CAFE_FULL_ADDRESS =
  `${CAFE_ADDRESS.street}, ${CAFE_ADDRESS.locality}, ${CAFE_ADDRESS.region}, ${CAFE_ADDRESS.state} ${CAFE_ADDRESS.postalCode}, ${CAFE_ADDRESS.country}`;

export const CAFE_LOCALITY_SHORT = `${CAFE_ADDRESS.locality}, ${CAFE_ADDRESS.state}`;

/** Phone & contact details tied to the real (India) location. */
export const CAFE_PHONE = '+91 98765 43210';
export const CAFE_PHONE_DISPLAY = '98765 43210';
export const CAFE_EMAIL = 'hello@auraartisancafe.com';

/* ────────────────────────────────────────────────────────────────────────────
 * 🇮🇳 India legal & business identity (single source of truth)
 * Used by the Terms/Privacy/Refunds/Shipping pages, footer trust badges,
 * GST invoice on the checkout success page, and grievance contact points.
 * ──────────────────────────────────────────────────────────────────────────── */
export const BUSINESS_NAME = 'Aura Artisan Cafe & Roastery';
export const BUSINESS_LEGAL_NAME = 'Aura Artisan Cafe & Roastery (OPC) Private Limited';
export const BUSINESS_REG_ADDRESS =
  'Garden Reach Road, Serampore, Hooghly, West Bengal 712250, India';

/** GSTIN (15-char Indian GST number) — replace with the real registered GSTIN. */
export const GSTIN = '19ABCDE1234F1Z5';

/** FSSAI license (14-digit) — replace with the real FSSAI registration number. */
export const FSSAI_LICENSE = '11523999000123';

/** CIN (Company Identification Number) — replace with the real CIN. */
export const CIN = 'U55209WB2025OPC123456';

/** FSSAI GST & license blurb used in footers / trust badges. */
export const FSSAI_BLURB = 'FSSAI Lic. No. 11523999000123';

/**
 * Grievance / Nodal officer (required under India's Consumer Protection
 * (E-Commerce) Rules, 2020 & the DPDP Act, 2023). Replace with real details.
 */
export const GRIEVANCE_OFFICER = {
  name: 'Ananya Sen',
  designation: 'Grievance & Nodal Officer',
  email: 'grievance@auraartisancafe.com',
  phone: '+91 98765 43210',
  responseTime: 'within 48 hours',
};

/** GST split — the app applies a flat 8.25% tax; presented as CGST + SGST. */
export const GST_TOTAL_RATE = 0.0825;
export const CGST_RATE = 0.04125;
export const SGST_RATE = 0.04125;

/** HSN codes (India) for invoice line items. */
export const HSN_CODES = {
  preparedFood: '2106',
  beverages: '2202',
  bakery: '1905',
  default: '9999',
};

/** Delivery: serviceable pincodes around Serampore / Kolkata (replace as needed). */
export const SERVICEABLE_PINCODES = [
  '712250', // Serampore
  '712201', // Rishra
  '712203', // Konnagar
  '712232', // Baidyabati
  '712248', // Sheoraphuli
  '700001', // Kolkata
  '700019', // Kolkata
  '700053', // Kolkata
  '700077', // Kolkata
];

/** WhatsApp ordering number (numeric, no +). */
export const WHATSAPP_NUMBER = '919876543210';

/**
 * Key-less Google Maps URL helpers. No API key required.
 * Pass `embed=true` to get the iframe-safe embed URL.
 */
export function googleMapsEmbedUrl(): string {
  return `https://maps.google.com/maps?q=${encodeURIComponent(CAFE_FULL_ADDRESS)}&z=15&output=embed`;
}

export function googleMapsDirectionUrl(): string {
  const { lat, lng } = CAFE_COORDS;
  const q = encodeURIComponent(`${lat},${lng} (${CAFE_LOCALITY_SHORT})`);
  return `https://www.google.com/maps/dir/?api=1&destination=${q}`;
}
