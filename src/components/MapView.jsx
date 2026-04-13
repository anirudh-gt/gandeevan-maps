import { MapContainer, TileLayer, ZoomControl } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

const MapView = () => {
  return (
    <MapContainer 
      center={[20.5937, 78.9629]} 
      zoom={5} 
      className="h-full w-full"
      // Step 1: Disable the default top-left zoom control
      zoomControl={false} 
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; OpenStreetMap contributors'
      />

      {/* Step 2: Add manual control. Use "bottomright" or "bottomleft" */}
      <ZoomControl position="bottomright" />
      
    </MapContainer>
  );
};

export default MapView;