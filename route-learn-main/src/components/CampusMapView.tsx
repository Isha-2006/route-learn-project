import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, CircleMarker } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useCampus } from '@/context/CampusContext';
import { useGeolocation } from '@/hooks/useGeolocation';
import { useEffect as useEff } from 'react';

const campusCenter: [number, number] = [28.6140, 77.2088];

const createMarkerIcon = (color: string, isActive: boolean) =>
  L.divIcon({
    className: '',
    html: `<div style="
      width: ${isActive ? '28px' : '22px'};
      height: ${isActive ? '28px' : '22px'};
      background: ${color};
      border: 3px solid white;
      border-radius: 50%;
      box-shadow: 0 2px 8px rgba(0,0,0,0.25);
      cursor: pointer;
      transition: transform 0.2s;
      ${isActive ? 'transform: scale(1.1);' : ''}
    "></div>`,
    iconSize: [isActive ? 28 : 22, isActive ? 28 : 22],
    iconAnchor: [isActive ? 14 : 11, isActive ? 14 : 11],
  });

function FlyToBuilding() {
  const { selectedBuilding } = useCampus();
  const map = useMap();
  useEffect(() => {
    if (selectedBuilding && Number.isFinite(selectedBuilding.lat) && Number.isFinite(selectedBuilding.lng)) {
      map.flyTo([selectedBuilding.lat, selectedBuilding.lng], 17, { duration: 0.8 });
    } else {
      map.flyTo(campusCenter, 16, { duration: 0.8 });
    }
  }, [selectedBuilding, map]);
  return null;
}

function UserPositionSync({ pos }: { pos: { lat: number; lng: number } | null }) {
  const { setUserPosition } = useCampus();
  useEff(() => { setUserPosition(pos); }, [pos, setUserPosition]);
  return null;
}

const CampusMapView = () => {
  const { data, selectedBuilding, selectBuilding } = useCampus();
  const { position } = useGeolocation(true);

  return (
    <MapContainer center={campusCenter} zoom={16} className="w-full h-full z-0" zoomControl={false}>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <FlyToBuilding />
      <UserPositionSync pos={position} />

      {data.buildings
        .filter((b) => Number.isFinite(b.lat) && Number.isFinite(b.lng))
        .map((building) => (
          <Marker
            key={building.id}
            position={[building.lat, building.lng]}
            icon={createMarkerIcon(building.color, selectedBuilding?.id === building.id)}
            eventHandlers={{ click: () => selectBuilding(building) }}
          >
            <Popup>
              <div style={{ fontFamily: 'Inter, sans-serif' }}>
                <strong>{building.name}</strong><br />
                <span style={{ fontSize: '12px', color: '#666' }}>{building.department}</span>
              </div>
            </Popup>
          </Marker>
        ))}

      {position && (
        <>
          <CircleMarker
            center={[position.lat, position.lng]}
            radius={10}
            pathOptions={{ color: '#2563eb', fillColor: '#3b82f6', fillOpacity: 0.9, weight: 3 }}
          >
            <Popup>You are here</Popup>
          </CircleMarker>
          <CircleMarker
            center={[position.lat, position.lng]}
            radius={28}
            pathOptions={{ color: '#3b82f6', fillColor: '#3b82f6', fillOpacity: 0.15, weight: 0 }}
          />
        </>
      )}
    </MapContainer>
  );
};

export default CampusMapView;
