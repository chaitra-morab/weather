import React from 'react';
import { useNavigate } from 'react-router-dom';
import { X, RefreshCw } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { removeFavorite } from '../../store/settingsSlice';
import { fetchCurrentWeather, fetchForecast, removeQuickCard } from '../../store/weatherSlice';
import { formatTemp, getIcon, degToCardinal } from '../../utils/helpers';

const CityCard = ({ data, isFavoriteCard = false }) => {
  const dispatch = useDispatch();
  const unit = useSelector(s => s.settings.unit);
  const navigate = useNavigate();

  if (!data) return null;

  const current = data.current;
  const fallback = data.forecast?.list?.[0];

  const weatherObj = current?.weather?.[0] || fallback?.weather?.[0];
  const Icon = getIcon(weatherObj?.icon);

  const tempRaw = current?.main?.temp ?? fallback?.main?.temp;
  const humidity = current?.main?.humidity ?? fallback?.main?.humidity ?? '--';
  const windSpeed = current?.wind?.speed ?? fallback?.wind?.speed ?? '--';
  const windDeg = current?.wind?.deg ?? fallback?.wind?.deg ?? null;
  const pressure = current?.main?.pressure ?? fallback?.main?.pressure ?? '--';
  const visibility = current?.visibility ?? '--';

  const temp = tempRaw !== undefined ? formatTemp(tempRaw, unit) : '--';

  const displayWindSpeed = windSpeed !== '--'
    ? unit === 'imperial'
      ? `${Math.round(windSpeed * 2.237)} mph`
      : `${Math.round(windSpeed * 3.6)} km/h`
    : '--';

const handleRemove = (e) => {
  e.stopPropagation();

  if (isFavoriteCard) {
    dispatch(removeFavorite(data.name));
    dispatch(removeCityByName(data.name));
  } else {
    dispatch(removeQuickCard(data.name));
  }
};

  const handleRefresh = (e) => {
    e.stopPropagation();
    dispatch(fetchCurrentWeather({ lat: data.lat, lon: data.lon, name: data.name, units: unit }));
    dispatch(fetchForecast({ lat: data.lat, lon: data.lon, name: data.name, units: unit }));
  };

  return (
    <div
      onClick={() => navigate(`/detail/${data.lat}/${data.lon}/${data.name}`)}
      className="block bg-white rounded-xl p-4 shadow hover:shadow-lg transition relative cursor-pointer border-b-4 border-indigo-600"
    >
      <div className="absolute -top-2 right-3 flex space-x-2">
  <button 
    onClick={handleRemove} 
    className="p-1 bg-red-500 text-white rounded-full shadow hover:bg-red-600"
    title={isFavoriteCard ? "Remove from Favorites" : "Remove"}
  >
    <X className="w-4 h-4" />
  </button>

  <button 
    onClick={handleRefresh} 
    className="p-1 bg-indigo-500 text-white rounded-full shadow hover:bg-indigo-600"
    title="Refresh"
  >
    <RefreshCw className="w-4 h-4" />
  </button>
</div>


      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-xl font-bold">{data.name}</h3>
          <p className="text-sm text-gray-500">{weatherObj?.description ?? 'N/A'}</p>
        </div>
        <div className="text-right">
          <div className="text-3xl font-extrabold text-indigo-600">{temp}</div>
          <div className="text-sm text-gray-600">
            {Math.round(humidity)}% | {displayWindSpeed} {windDeg ? degToCardinal(windDeg) : ''}
          </div>
        </div>
      </div>

      <div className="flex justify-between mt-3">
        <Icon className="w-16 h-16 text-blue-500" />
        <div className="text-sm text-gray-600 text-right">
          <div>Pressure: {pressure} hPa</div>
          <div>Visibility: {visibility !== '--' ? `${Math.round(visibility / 1000)} km` : '--'}</div>
        </div>
      </div>
    </div>
  );
};

export default CityCard;
