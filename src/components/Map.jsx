import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, ZoomControl } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Camera, MapPin, Building2 } from 'lucide-react';
import { renderToStaticMarkup } from 'react-dom/server';

// Custom Marker Icons
const cameraIcon = L.divIcon({
  html: renderToStaticMarkup(<div className="bg-red-500 p-1.5 rounded-full border-2 border-white shadow-lg"><Camera color="white" size={18} /></div>),
  className: '', iconSize: [30, 30], iconAnchor: [15, 15],
});

const searchIcon = L.divIcon({
  html: renderToStaticMarkup(<div className="bg-blue-600 p-2 rounded-full border-2 border-white shadow-xl animate-bounce"><Building2 color="white" size={24} /></div>),
  className: '', iconSize: [40, 40], iconAnchor: [20, 20],
});

function ChangeView({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.flyTo([center.lat, center.lng], 17, { // Zooming in closer for shops
        duration: 1.5
      });
    }
  }, [center, map]);
  return null;
}

const Map = ({ location, cameras }) => {
  return (
    <MapContainer center={[location.lat, location.lng]} zoom={13} zoomControl={false} className="h-full w-full">
      {/* Professional Dark Mode Tiles (CartoDB Dark Matter) */}
      <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
      
      <ZoomControl position="bottomright" />
      <ChangeView center={location} />

      {/* Searched Location */}
      <Marker position={[location.lat, location.lng]} icon={searchIcon}>
        <Popup className="custom-popup">
          <div className="p-2 min-w-[200px]">
            <h3 className="font-bold text-lg text-blue-600 border-b pb-1 mb-2">Target Located</h3>
            <p className="text-xs text-gray-700 font-medium leading-relaxed">{location.name}</p>
            <div className="mt-3 flex gap-2">
              <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-tighter">Verified</span>
              <span className="bg-gray-100 text-gray-700 px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-tighter">{location.type}</span>
            </div>
          </div>
        </Popup>
      </Marker>

      {/* Cameras */}
      {cameras.map((cam) => (
        <Marker key={cam.id} position={[cam.lat, cam.lng]} icon={cameraIcon}>
          <Popup>
             <div className="text-center">
              <span className="text-[10px] font-bold text-red-500 uppercase">CCTV Live</span>
              <img src={`https://picsum.photos/seed/${cam.id}/300/180`} className="rounded-lg mt-2 shadow-lg" alt="feed" />
              <p className="text-xs mt-2 text-gray-500">Device ID: {cam.id}</p>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
};

export default Map;