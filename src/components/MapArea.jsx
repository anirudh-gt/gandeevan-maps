import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Camera } from 'lucide-react';
import { renderToStaticMarkup } from 'react-dom/server';

// Fix missing default marker icons in React-Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom camera image icon (pure image, no pin)
const cameraIcon = L.divIcon({
  html: renderToStaticMarkup(
    <div style={{ filter: 'drop-shadow(0px 4px 6px rgba(0,0,0,0.5))' }}>
      <Camera color="#1e3a8a" fill="#eff6ff" size={32} />
    </div>
  ),
  className: '', // Removes default Leaflet marker styling so it's JUST the image
  iconSize: [32, 32],
  iconAnchor: [16, 16],
  popupAnchor: [0, -16],
});

// Utility component to dynamically update map center based on search
const MapUpdater = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.flyTo([center.lat, center.lng], 16, { animate: true });
    }
  }, [center, map]);
  return null;
};

const LocationTrigger = ({ locateUser, onLocateComplete }) => {
  const map = useMap();

  useEffect(() => {
    if (locateUser) {
      map.locate().on('locationfound', function (e) {
        map.flyTo(e.latlng, 16);
        onLocateComplete();
      }).on('locationerror', function(e) {
        alert(e.message); // Simple feedback for now
        onLocateComplete();
      });
    }
  }, [locateUser, onLocateComplete, map]);

  return null;
};

const MapArea = ({ center, setCameraCount, theme, locateUser, onLocateComplete }) => {
  const [cameras, setCameras] = useState([]);
  // Default to a central location (e.g., India) when no search is active
  const defaultCenter = [20.5937, 78.9629];

  useEffect(() => {
    if (center) {
      const numCameras = Math.floor(Math.random() * 15) + 5; // Simulating 5 to 20 cameras
      setCameraCount(numCameras);
      
      // Generate random locations specifically inside the 500m radius
      const newCameras = Array.from({ length: numCameras }).map((_, i) => {
        const radiusInDegrees = 500 / 111300; // 500m roughly converted to latitude degrees
        const u = Math.random();
        const v = Math.random();
        const w = radiusInDegrees * Math.sqrt(u);
        const t = 2 * Math.PI * v;
        
        return {
          id: i,
          lat: center.lat + w * Math.sin(t),
          lng: center.lng + w * Math.cos(t),
          imgId: Math.floor(Math.random() * 1000) // For a random image
        };
      });
      setCameras(newCameras);
    }
  }, [center, setCameraCount]);

  return (
    <MapContainer center={center ? [center.lat, center.lng] : defaultCenter} zoom={center ? 16 : 5} className="w-full h-screen z-0">
      <TileLayer
        key={theme} // Force re-render on theme change
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
        url={
          theme === 'dark'
            ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
            : 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png'
        } />
      <MapUpdater center={center} />
      <LocationTrigger locateUser={locateUser} onLocateComplete={onLocateComplete} />
      
      {center && (
        <>
          <Circle center={[center.lat, center.lng]} pathOptions={{ fillColor: '#3b82f6', fillOpacity: 0.15, color: '#2563eb', weight: 2 }} radius={500} />
          <Marker position={[center.lat, center.lng]}><Popup><b>{center.name}</b><br/>{center.fullAddress}</Popup></Marker>

          {cameras.map(cam => (
            <Marker key={cam.id} position={[cam.lat, cam.lng]} icon={cameraIcon}>
              <Popup>
                <div className="text-center font-semibold mb-2">Camera Feed #{cam.id + 1}</div>
                <img src={`https://picsum.photos/seed/${cam.imgId}/200/150`} alt="Camera Feed" className="rounded-md border border-gray-300 w-full" />
              </Popup>
            </Marker>
          ))}
        </>
      )}
    </MapContainer>
  );
};
export default MapArea;