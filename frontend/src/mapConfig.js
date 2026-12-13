// Shared settings for every Leaflet map in the app.

// OpenStreetMap tiles: free, no API key. Attribution is required by their license.
export const TILE_URL = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
export const TILE_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

// Where maps start when there is nothing to show yet (Kolkata). Change this for another city.
export const DEFAULT_CENTER = [22.5726, 88.3639];
export const DEFAULT_ZOOM = 12;

// Pin colour per status, matching the StatusBadge colours
export const STATUS_COLORS = {
  REPORTED: '#f59e0b',
  VERIFIED: '#0ea5e9',
  ASSIGNED: '#8b5cf6',
  IN_PROGRESS: '#f97316',
  RESOLVED: '#22c55e'
};
