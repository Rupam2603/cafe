export interface LocationResult {
  latitude: number;
  longitude: number;
  address: string;
}

/**
 * Get the user's current location using the browser Geolocation API.
 * Returns latitude/longitude and a reverse-geocoded address via the
 * free Nominatim service (OpenStreetMap) — no API key required.
 */
export function getCurrentLocation(): Promise<LocationResult> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by your browser.'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        try {
          const address = await reverseGeocode(latitude, longitude);
          resolve({ latitude, longitude, address });
        } catch {
          // If reverse-geocoding fails, still return the coordinates.
          resolve({
            latitude,
            longitude,
            address: `${latitude.toFixed(4)}°, ${longitude.toFixed(4)}°`,
          });
        }
      },
      (err) => {
        reject(new Error(err.message || 'Unable to retrieve your location.'));
      },
      { enableHighAccuracy: true, maximumAge: 60000, timeout: 8000 },
    );
  });
}

async function reverseGeocode(lat: number, lng: number): Promise<string> {
  const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`;
  const res = await fetch(url, {
    headers: { 'User-Agent': 'aura-cafe-web' },
  });
  if (!res.ok) {
    throw new Error('Reverse geocoding failed');
  }
  const data = await res.json();
  return data.display_name || `${lat.toFixed(4)}°, ${lng.toFixed(4)}°`;
}
