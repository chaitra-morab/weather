import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Header from '../components/Header';
import CitySearch from '../components/ui/CitySearch';
import CityCard from '../components/ui/CityCard';
import SettingsPanel from '../components/ui/SettingsPanel';
import { fetchCurrentWeather, fetchForecast } from '../store/weatherSlice';
import { Heart, Loader2 } from 'lucide-react';

const Dashboard = () => {
  const dispatch = useDispatch();
  const favorites = useSelector(s => s.settings.favoriteCities);
  const { cities, quickCards, loading, error } = useSelector(s => s.weather);
  const unit = useSelector(s => s.settings.unit);

  useEffect(() => {
    if (favorites.length === 0) return;
    favorites.forEach(c => {
      const existingCity = cities.find(city => city.name === c.name);
      if (!existingCity || !existingCity.current || !existingCity.forecast) {
        dispatch(fetchCurrentWeather({ lat: c.lat, lon: c.lon, name: c.name, units: unit }));
        dispatch(fetchForecast({ lat: c.lat, lon: c.lon, name: c.name, units: unit }));
      }
    });
  }, [dispatch, unit, favorites.length]); 

  const getCityData = (fav) => {
    return cities.find(c => c.name === fav.name) || { name: fav.name, lat: fav.lat, lon: fav.lon, current: null, forecast: null, daily: [], id: fav.id };
  };
  
  
  const getQuickCardData = (q) => {
      return cities.find(c => c.name === q.name) || q;
  };

  return (
    <div className="min-h-screen bg-linear-to-r from-cyan-50 via-blue-100 to-indigo-200 font-sans">
      <Header />
      <main className="max-w-6xl mx-auto p-4 sm:p-6 space-y-8">
        <div className="flex items-center justify-between">
          <h2 className="text-3xl font-extrabold text-gray-900">Get real time weather </h2>
          <SettingsPanel />
        </div>

        <div className="bg-white p-4 rounded-2xl shadow-xl">
          <CitySearch />
        </div>
        {loading && (
          <div className="flex items-center justify-center space-x-3 p-6 bg-indigo-50 rounded-xl shadow">
            <Loader2 className="w-6 h-6 animate-spin text-indigo-600" />
            <div className="text-indigo-800 font-medium">Loading weather data...</div>
          </div>
        )}
        {error && (
          <div className="p-4 bg-red-100 text-red-700 rounded-xl shadow-md border-l-4 border-red-500">
            <strong>API Error:</strong> {error}. Please check the console for details.
          </div>
        )}

        <div className="space-y-4">
            <h3 className="text-xl font-bold text-gray-800">Recent Searches</h3>
            {quickCards.length === 0 ? (
              <div className="p-8 bg-gray-100 rounded-xl text-center shadow-inner">
                <p className="text-gray-500">Use the search bar above to look up weather and see your recent searches here.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"> 
                {quickCards.slice(0, 3).map(q => (
                  <CityCard 
                    key={q.id || `${q.name}-${q.lat}-${q.lon}`} 
                    data={getQuickCardData(q)} 
                    isFavoriteCard={false} 
                  />
                ))}
              </div>
            )}
        </div>
        <div className="space-y-4">
            <h3 className="text-xl font-bold text-gray-800 flex items-center">
              <Heart className="w-5 h-5 mr-2 text-red-500 fill-red-500"/> Favorite Cities
            </h3>
            {favorites.length === 0 ? (
              <div className="p-8 bg-yellow-50 rounded-xl text-center shadow-inner border border-yellow-200">
                <Heart className="w-10 h-10 mx-auto text-yellow-600 mb-2" />
                <h4 className="mt-2 text-xl font-semibold text-yellow-800">No Favorite Cities</h4>
                <p className="mt-1 text-sm text-yellow-700">Find a city using the search bar and click the heart icon to add it to your permanent dashboard.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {favorites.map(f => (
                  <CityCard key={f.id} data={getCityData(f)} isFavoriteCard={true} />
                ))}
              </div>
            )}
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
