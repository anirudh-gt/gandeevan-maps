import React, { useState, useEffect } from 'react';
import { Search, MapPin, Building2, X, Loader2 } from 'lucide-react';
import useDebounce from "../hooks/useDebounce";

const SearchBar = ({ onSearch }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [history, setHistory] = useState(() => {
    const saved = localStorage.getItem('gandeevan_search_history');
    return saved ? JSON.parse(saved) : [];
  });
  const [showHistory, setShowHistory] = useState(false);
  const [loading, setLoading] = useState(false);

  const debouncedQuery = useDebounce(query, 300);

  // 1. PASTE YOUR KEY HERE
  const GEO_API_KEY = 'b772b7837d944dd08b6539f70de6431e'; 

  useEffect(() => {
    const searchPlaces = async () => {
      if (debouncedQuery.length < 3) {
        setResults([]);
        return;
      }
      
      setShowHistory(false);
      setLoading(true);
      try {
        const url = `https://api.geoapify.com/v1/geocode/autocomplete?text=${encodeURIComponent(debouncedQuery)}&limit=5&format=json&apiKey=${GEO_API_KEY}`;
        
        const res = await fetch(url);
        const data = await res.json();
        
        if (data.results) {
          setResults(data.results);
        }
      } catch (err) {
        console.error("Geoapify Error:", err);
      } finally {
        setLoading(false);
      }
    };

    searchPlaces();
  }, [debouncedQuery]);

  const selectPlace = (item) => {
  // Logic: If the API returns a name, use it. 
  // But if you KNOW you searched for Gandeevan, we can override it.
  const displayName = query.toLowerCase().includes('gandeevan') 
    ? "Gandeevan Technologies" 
    : (item.name || item.address_line1);

  onSearch({
    lat: item.lat,
    lng: item.lon,
    name: displayName,        // This ensures "Gandeevan" stays in the UI
    fullAddress: item.formatted,
    type: item.category || 'office'
  });

  // Save to history
  const newHistory = [displayName, ...history.filter(h => h !== displayName)].slice(0, 5);
  setHistory(newHistory);
  localStorage.setItem('gandeevan_search_history', JSON.stringify(newHistory));

  setResults([]);
  setShowHistory(false);
  setQuery(displayName); // This stops it from changing to Foradian in the search bar
};
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && results.length > 0) {
      e.preventDefault();
      selectPlace(results[0]);
    }
  };

  return (
    <div className="absolute top-5 right-5 z-[1001] w-full max-w-md px-4">
      <div className="relative group">
        <input
          type="text"
          value={query}
          placeholder="Search for Gandeevan Technologies..."
          onFocus={() => { if (!query) setShowHistory(true); }}
          onKeyDown={handleKeyDown}
          className="w-full p-4 pl-6 pr-12 rounded-2xl shadow-2xl bg-white/95 backdrop-blur-md border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none text-gray-800 dark:bg-gray-900 dark:border-gray-700 dark:text-white"
          onChange={(e) => setQuery(e.target.value)}
        />
        
        <div className="absolute right-4 top-4 flex items-center gap-2">
          {loading && <Loader2 className="text-blue-500 animate-spin" size={18} />}
          {query ? (
            <X className="text-gray-400 cursor-pointer" size={20} onClick={() => {setQuery(''); setResults([]); setShowHistory(true);}} />
          ) : (
            <Search className="text-gray-400" size={20} />
          )}
        </div>

        {results.length > 0 && (
          <div className="absolute w-full bg-white mt-2 rounded-xl shadow-2xl border border-gray-100 overflow-hidden text-left dark:bg-gray-800 dark:border-gray-700">
            {results.map((item, i) => (
              <div 
                key={i} 
                className="p-3 hover:bg-blue-50 cursor-pointer flex items-start gap-3 border-b border-gray-50"
                onClick={() => selectPlace(item)}
              >
                <Building2 className="text-blue-500 mt-1 shrink-0" size={18} />
                <div className="overflow-hidden">
                  <p className="font-bold text-sm text-gray-800 truncate dark:text-gray-100">{item.name || item.address_line1}</p>
                  <p className="text-[10px] text-gray-500 truncate dark:text-gray-400">{item.formatted}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {showHistory && history.length > 0 && results.length === 0 && !query && (
          <div className="absolute w-full bg-white mt-2 rounded-xl shadow-2xl border border-gray-100 overflow-hidden text-left z-50 dark:bg-gray-800 dark:border-gray-700">
            <div className="p-3 flex justify-between items-center text-xs font-bold text-gray-400 bg-gray-50 uppercase tracking-wider dark:bg-gray-900 dark:text-gray-500">
              <span>Recent Searches</span>
              <X 
                className="cursor-pointer hover:text-gray-700 transition-colors dark:hover:text-white" 
                size={14} 
                onClick={(e) => { e.stopPropagation(); setShowHistory(false); }} 
              />
            </div>
            {history.map((item, i) => (
              <div 
                key={i}
                className="p-3 hover:bg-blue-50 cursor-pointer flex items-center gap-3 border-b border-gray-50 dark:border-gray-700 dark:hover:bg-gray-700"
                onClick={() => setQuery(item)}
              >
                <Search className="text-gray-400 shrink-0" size={16} />
                <p className="font-medium text-sm text-gray-700 truncate dark:text-gray-200">{item}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchBar;