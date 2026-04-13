
import React, { useState, useEffect } from 'react';
import SearchBar from './components/SearchBar';
import MapArea from './components/MapArea';
import { ShieldAlert, X, Sun, Moon, LocateFixed, MoveRight } from 'lucide-react';

function App() {
  const [location, setLocation] = useState(null);
  const [cameraCount, setCameraCount] = useState(0);
  const [theme, setTheme] = useState('light');
  const [locateUser, setLocateUser] = useState(false);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const handleSearch = (placeData) => {
    setLocation(placeData);
  };

  // Define a default map center for consistency, matching MapArea's internal default
  const defaultMapCenter = { lat: 20.5937, lng: 78.9629 };

  const handleMoveRight = () => {
    setLocation(prevLocation => {
      const currentLat = prevLocation ? prevLocation.lat : defaultMapCenter.lat;
      const currentLng = prevLocation ? prevLocation.lng : defaultMapCenter.lng;
      // Increase longitude to move the map content to the right
      return { ...prevLocation, lat: currentLat, lng: currentLng + 0.05 };
    });
  };

  return (
    <div className={`relative w-full h-screen overflow-hidden font-sans ${theme}`}>
      <SearchBar onSearch={handleSearch} />
      
      {/* Info Dashboard */}
      <div className="absolute bottom-5 left-4 z-[1000] bg-white/90 backdrop-blur-md p-4 rounded-2xl shadow-xl border border-gray-200 max-w-sm dark:bg-gray-800/90 dark:border-gray-700">
        <div className="flex justify-between items-center">
          <h1 className="text-xl font-bold text-gray-800 flex items-center gap-2 dark:text-white">
            <ShieldAlert className="text-blue-600" /> Gandeevan Maps
          </h1>
          <button onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} className="p-2 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors" title="Toggle Theme">
            {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
          </button>
        </div>
        <p className="text-sm text-gray-500 mt-1 dark:text-gray-400">Locate areas and detect security cameras within a 500m radius.</p>
        
        {location && (
          <div className="relative mt-4 p-3 bg-blue-50 rounded-xl border border-blue-100 dark:bg-blue-900/50 dark:border-blue-800">
            <button 
              onClick={() => setLocation(null)} 
              className="absolute top-3 right-3 text-blue-400 hover:text-blue-700 transition-colors dark:text-blue-300 dark:hover:text-white"
            >
              <X size={16} />
            </button>
            <h2 className="font-semibold text-gray-800 pr-6 dark:text-white">{location.name}</h2>
            <p className="text-xs text-gray-600 mt-1 line-clamp-2 dark:text-gray-300">{location.fullAddress}</p>
            <div className="mt-3 flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-200">Cameras Detected:</span>
              <span className="px-2 py-1 bg-blue-600 text-white text-xs font-bold rounded-lg">{cameraCount} Active</span>
            </div>
          </div>
        )}
      </div>

      {/* Map Controls */}
      <div className="absolute bottom-5 right-5 z-[1000] flex flex-col gap-2">
        <button onClick={() => setLocateUser(true)} className="p-3 bg-white rounded-full shadow-lg hover:bg-gray-100 transition-colors dark:bg-gray-800 dark:hover:bg-gray-700" title="My Location">
          <LocateFixed className="text-gray-700 dark:text-gray-300" size={20} />
        </button>
        <button onClick={handleMoveRight} className="p-3 bg-white rounded-full shadow-lg hover:bg-gray-100 transition-colors dark:bg-gray-800 dark:hover:bg-gray-700" title="Move Map Right">
          <MoveRight className="text-gray-700 dark:text-gray-300" size={20} />
        </button>
      </div>

      <MapArea center={location} setCameraCount={setCameraCount} theme={theme} locateUser={locateUser} onLocateComplete={() => setLocateUser(false)} />
    </div>
  );
}
export default App;