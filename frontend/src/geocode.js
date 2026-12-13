// Geocoding with OpenStreetMap's free Nominatim service (no API key needed).
// Uses plain fetch, NOT apiFetch: apiFetch would send our JWT to a third-party server.
// Nominatim's usage policy allows ~1 request per second, so we only call it on a
// button click, never on every keystroke.
const NOMINATIM_URL = 'https://nominatim.openstreetmap.org';

// Address text -> list of matching places with coordinates
export async function searchAddress(query) {
  const params = new URLSearchParams({
    q: query,
    format: 'json',
    limit: '5',
    countrycodes: 'in' // CivicFix serves Indian municipalities, so only search India
  });
  const res = await fetch(`${NOMINATIM_URL}/search?${params}`);
  if (!res.ok) {
    throw new Error('Address search is unavailable right now. Try again in a moment.');
  }
  const results = await res.json();
  return results.map((place) => ({
    label: place.display_name,
    latitude: Number(place.lat).toFixed(7),
    longitude: Number(place.lon).toFixed(7)
  }));
}

// Coordinates -> readable address (used after "Use my current location")
export async function reverseGeocode(latitude, longitude) {
  const params = new URLSearchParams({ lat: latitude, lon: longitude, format: 'json' });
  const res = await fetch(`${NOMINATIM_URL}/reverse?${params}`);
  if (!res.ok) return '';
  const data = await res.json();
  return data.display_name || '';
}
