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
export const CAFE_EMAIL = 'hello@auraartisancafe.com';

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
