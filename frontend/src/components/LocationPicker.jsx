import { useEffect } from 'react';
import { MapContainer, TileLayer, CircleMarker, useMap, useMapEvents } from 'react-leaflet';
import { TILE_URL, TILE_ATTRIBUTION, DEFAULT_CENTER, DEFAULT_ZOOM } from '../mapConfig';

// Listens for clicks on the map and reports the clicked coordinates
function ClickToPick({ onPick }) {
  useMapEvents({
    click(e) {
      onPick(e.latlng.lat.toFixed(7), e.latlng.lng.toFixed(7));
    }
  });
  return null;
}

// When the location changes from outside (GPS or address search), fly there
function FlyToPoint({ latitude, longitude }) {
  const map = useMap();

  useEffect(() => {
    if (latitude && longitude) {
      map.flyTo([Number(latitude), Number(longitude)], Math.max(map.getZoom(), 16), { duration: 0.8 });
    }
  }, [latitude, longitude, map]);

  return null;
}

function LocationPicker({ latitude, longitude, onPick }) {
  const hasPoint = latitude && longitude;

  return (
    <div className="isolate rounded-md overflow-hidden border border-stone-300 dark:border-stone-700 h-64 cursor-crosshair">
      <MapContainer center={DEFAULT_CENTER} zoom={DEFAULT_ZOOM} className="h-full w-full">
        <TileLayer url={TILE_URL} attribution={TILE_ATTRIBUTION} />
        <ClickToPick onPick={onPick} />
        <FlyToPoint latitude={latitude} longitude={longitude} />
        {hasPoint && (
          <CircleMarker
            center={[Number(latitude), Number(longitude)]}
            radius={10}
            pathOptions={{ color: '#ffffff', weight: 3, fillColor: '#dc2626', fillOpacity: 1 }}
          />
        )}
      </MapContainer>
    </div>
  );
}

export default LocationPicker;
