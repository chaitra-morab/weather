import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCurrentWeather, fetchForecast } from '../../store/weatherSlice';
import { RefreshCw } from 'lucide-react';

export default function SettingsPanel() {
  const dispatch = useDispatch();
  const unit = useSelector(s => s.settings.unit);
  const favorites = useSelector(s => s.settings.favoriteCities);
  const loading = useSelector(s => s.weather.loading);

  const handleRefreshAll = () => {
    favorites.forEach(c => {
      dispatch(fetchCurrentWeather({ lat: c.lat, lon: c.lon, name: c.name, units: unit }));
      dispatch(fetchForecast({ lat: c.lat, lon: c.lon, name: c.name, units: unit }));
    });
  };

  return (
    <button 
      onClick={handleRefreshAll} 
      disabled={loading} 
      className={`px-4 py-2 rounded-full text-white flex items-center justify-center transition shadow-md whitespace-nowrap ${loading ? 'bg-gray-500 cursor-not-allowed' : 'bg-green-500 hover:bg-green-600'}`}
    >
      <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
      <span className="ml-2">{loading ? 'Refreshing...' : 'Refresh All'}</span>
    </button>
  );
}