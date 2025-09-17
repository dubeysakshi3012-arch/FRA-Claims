import React, { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Village } from '@shared/types';
import 'leaflet/dist/leaflet.css';

// Fix for default markers in react-leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface VillageMapProps {
  villages: Village[];
  selectedVillage?: Village | null;
  onVillageSelect?: (village: Village) => void;
  height?: string;
}

const MapController: React.FC<{ villages: Village[] }> = ({ villages }) => {
  const map = useMap();

  useEffect(() => {
    if (villages.length > 0) {
      const bounds = L.latLngBounds(
        villages.map(village => [village.latitude, village.longitude])
      );
      map.fitBounds(bounds, { padding: [20, 20] });
    }
  }, [villages, map]);

  return null;
};

export const VillageMap: React.FC<VillageMapProps> = ({
  villages,
  selectedVillage,
  onVillageSelect,
  height = '100%'
}) => {
  const mapRef = useRef<L.Map>(null);

  const getMarkerColor = (village: Village) => {
    // You can customize marker colors based on village properties
    if (village.waterAvailability === 'High') return 'green';
    if (village.waterAvailability === 'Medium') return 'orange';
    return 'red';
  };

  const createCustomIcon = (color: string) => {
    return L.divIcon({
      className: 'custom-marker',
      html: `
        <div style="
          background-color: ${color};
          width: 20px;
          height: 20px;
          border-radius: 50%;
          border: 2px solid white;
          box-shadow: 0 2px 4px rgba(0,0,0,0.3);
        "></div>
      `,
      iconSize: [20, 20],
      iconAnchor: [10, 10]
    });
  };

  return (
    <div style={{ height, width: '100%' }}>
      <MapContainer
        ref={mapRef}
        center={[20.5937, 78.9629]} // Center of India
        zoom={5}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        <MapController villages={villages} />
        
        {villages.map((village) => (
          <Marker
            key={village.id}
            position={[village.latitude, village.longitude]}
            icon={createCustomIcon(getMarkerColor(village))}
            eventHandlers={{
              click: () => onVillageSelect?.(village)
            }}
          >
            <Popup>
              <div style={{ minWidth: 200 }}>
                <h3 style={{ margin: '0 0 8px 0', fontSize: '16px', fontWeight: 'bold' }}>
                  {village.name}
                </h3>
                <p style={{ margin: '4px 0', fontSize: '14px' }}>
                  <strong>State:</strong> {village.state}
                </p>
                <p style={{ margin: '4px 0', fontSize: '14px' }}>
                  <strong>District:</strong> {village.district}
                </p>
                <p style={{ margin: '4px 0', fontSize: '14px' }}>
                  <strong>Tribal Group:</strong> {village.tribalGroup}
                </p>
                <p style={{ margin: '4px 0', fontSize: '14px' }}>
                  <strong>Population:</strong> {village.population.toLocaleString()}
                </p>
                <p style={{ margin: '4px 0', fontSize: '14px' }}>
                  <strong>Water Availability:</strong> 
                  <span style={{ 
                    color: village.waterAvailability === 'High' ? 'green' : 
                           village.waterAvailability === 'Medium' ? 'orange' : 'red',
                    fontWeight: 'bold',
                    marginLeft: '4px'
                  }}>
                    {village.waterAvailability}
                  </span>
                </p>
                <p style={{ margin: '4px 0', fontSize: '14px' }}>
                  <strong>Connectivity:</strong> 
                  <span style={{ 
                    color: village.connectivityStatus === 'Good' ? 'green' : 
                           village.connectivityStatus === 'Moderate' ? 'orange' : 'red',
                    fontWeight: 'bold',
                    marginLeft: '4px'
                  }}>
                    {village.connectivityStatus}
                  </span>
                </p>
                {onVillageSelect && (
                  <button
                    onClick={() => onVillageSelect(village)}
                    style={{
                      marginTop: '8px',
                      padding: '6px 12px',
                      backgroundColor: '#2e7d32',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontSize: '12px'
                    }}
                  >
                    View Details
                  </button>
                )}
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};
