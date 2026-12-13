import { useEffect } from 'react';
import { Link } from 'react-router';
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from 'react-leaflet';
import { TILE_URL, TILE_ATTRIBUTION, DEFAULT_CENTER, DEFAULT_ZOOM, STATUS_COLORS } from '../mapConfig';
import StatusBadge from './StatusBadge';
import { typeLabel } from '../issueTypes';

// Zooms the map so every pin is visible. It lives inside <MapContainer>
// because useMap() only works there.
function FitToIssues({ issues }) {
  const map = useMap();

  useEffect(() => {
    if (issues.length === 0) return;
    const points = issues.map((issue) => [Number(issue.latitude), Number(issue.longitude)]);
    map.fitBounds(points, { padding: [40, 40], maxZoom: 15 });
  }, [issues, map]);

  return null;
}

function IssueMap({ issues, className = 'h-[70vh]' }) {
  return (
    // isolate keeps Leaflet's high z-index layers below our fixed navbar
    <div className={`isolate rounded-xl overflow-hidden border border-stone-200 dark:border-stone-800 ${className}`}>
      <MapContainer center={DEFAULT_CENTER} zoom={DEFAULT_ZOOM} className="h-full w-full">
        <TileLayer url={TILE_URL} attribution={TILE_ATTRIBUTION} />
        <FitToIssues issues={issues} />

        {issues.map((issue) => (
          // CircleMarker is drawn as SVG, so we avoid Leaflet's image icons
          // (those break with bundlers like Vite without extra setup)
          <CircleMarker
            key={issue.id}
            center={[Number(issue.latitude), Number(issue.longitude)]}
            radius={9}
            pathOptions={{
              color: '#ffffff',
              weight: 2,
              fillColor: STATUS_COLORS[issue.status] || '#78716c',
              fillOpacity: 0.95
            }}
          >
            <Popup>
              <div className="min-w-[180px]">
                <div className="flex items-center justify-between gap-3 mb-1">
                  <strong className="text-sm">{typeLabel(issue)}</strong>
                  <StatusBadge status={issue.status} />
                </div>
                {issue.address && <p className="!my-1 text-xs text-stone-500">{issue.address}</p>}
                <Link to={`/issues/${issue.id}`} className="text-xs font-medium underline">
                  View issue #{issue.id} →
                </Link>
              </div>
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>
    </div>
  );
}

export default IssueMap;
