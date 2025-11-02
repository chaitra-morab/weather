import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { GEOCODING_URL, API_KEY } from '../../api/config';
import { MapPin, Search, Loader2, Plus } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { addFavorite, toggleUnit } from '../../store/settingsSlice';
import { fetchCurrentWeather, fetchForecast } from '../../store/weatherSlice';

const CitySearch = ({ onGetStarted }) => {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const debounceRef = useRef(null);
  
  const dispatch = useDispatch();
  const favoriteCities = useSelector(s => s.settings.favoriteCities);
  const unit = useSelector(s => s.settings.unit);
  const cities = useSelector(s => s.weather.cities);

  const handleToggle = () => {
    dispatch(toggleUnit());

    cities.forEach(city => {
      dispatch(fetchCurrentWeather({ lat: city.lat, lon: city.lon, name: city.name, units: unit === 'metric' ? 'imperial' : 'metric' }));
      dispatch(fetchForecast({ lat: city.lat, lon: city.lon, name: city.name, units: unit === 'metric' ? 'imperial' : 'metric' }));
    });
  };

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      if (query.length > 1) fetchSuggestions(query);
      else setSuggestions([]);
    }, 350);
    return () => clearTimeout(debounceRef.current);
  }, [query]);

  const fetchSuggestions = async (q) => {
    setLoading(true);
    try {
      const res = await axios.get(GEOCODING_URL, { params: { q, limit: 6, appid: API_KEY }});
      const uniqueSuggestions = res.data.reduce((acc, current) => {
        const exists = acc.some(item => item.name === current.name && item.state === current.state && item.country === current.country);
        return exists ? acc : [...acc, current];
      }, []);
      setSuggestions(uniqueSuggestions);
    } catch {
      setSuggestions([]);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = (city) => {
    const exists = favoriteCities.some(f => f.name.toLowerCase() === city.name.toLowerCase());
    if (exists) return alert(`${city.name} is already a favorite`);
    dispatch(addFavorite(city));
    setQuery(''); setSuggestions([]);
  };

  const handleGetStarted = (city) => {
    setQuery(''); setSuggestions([]);
    dispatch(fetchCurrentWeather({ ...city, units: unit }));
    dispatch(fetchForecast({ ...city, units: unit }));
    if (onGetStarted) onGetStarted(city);
  };

  return (
    <div className="relative w-full">
      <div className="flex items-center w-full">
        
        <div className="relative grow">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search city..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full p-3 pl-10 border rounded-l-xl border-r-0 rounded-r-none focus:ring-2 focus:ring-indigo-500"
          />
          {loading && <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 animate-spin text-indigo-600" />}
        </div>

        <div className="flex bg-white rounded-r-xl border border-l-0 border-gray-200">
          <button
            onClick={handleToggle}
            disabled={unit === 'metric'}
            className={`h-full px-3 py-3 font-bold transition border-l rounded-r-none ${unit === 'metric' ? 'bg-indigo-600 text-white' : 'text-gray-800'}`}
          >°C</button>

          <button
            onClick={handleToggle}
            disabled={unit === 'imperial'}
            className={`h-full px-3 py-3 font-bold transition rounded-r-xl ${unit === 'imperial' ? 'bg-indigo-600 text-white' : 'text-gray-800'}`}
          >°F</button>
        </div>
      </div>

      {suggestions.length > 0 && (
        <ul className="absolute z-30 w-[calc(100%-80px)] mt-2 bg-white rounded-md shadow-lg max-h-64 overflow-y-auto border">
          {suggestions.map((c, idx) => (
            <li key={`${c.lat}-${c.lon}-${idx}`} className="p-3 flex justify-between items-center border-b hover:bg-indigo-50">
              <div className="flex items-center gap-2">
                <MapPin className="w-5 h-5 text-indigo-500" />
                <span>{c.name}{c.state ? `, ${c.state}` : ''}, {c.country}</span>
              </div>

              <div className="flex gap-2">
                <button onClick={() => handleGetStarted(c)} className="px-3 py-1 rounded-full bg-indigo-600 text-white hover:bg-indigo-700 text-sm">
                  Get Started
                </button>
                <button onClick={() => handleAdd(c)} className="p-2 rounded-full bg-green-500 text-white hover:bg-green-600">
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

    </div>
  );
};

export default CitySearch;
