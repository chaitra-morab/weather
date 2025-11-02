import React, { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCurrentWeather, fetchForecast } from '../store/weatherSlice';
import { Loader2, ArrowLeft, Sunrise, Sunset, Droplet, Gauge, Wind, Eye, Cloud } from 'lucide-react';
import WeatherChart from '../components/charts/WeatherChart';
import { formatTemp, getIcon, formatTime, degToCardinal } from '../utils/helpers';

const StatCard = ({ title, value, Icon }) => (
  <div className="p-4 bg-white rounded-xl shadow text-center border">
    <Icon className="mx-auto mb-2 w-6 h-6 text-blue-500" />
    <p className="text-xs text-gray-500">{title}</p>
    <p className="font-bold mt-1 text-lg">{value}</p>
  </div>
);

const HourlyForecastItem = ({ time, icon, temp }) => {
  const Icon = getIcon(icon);
  return (
    <div className="shrink-0 w-24 text-center p-3 bg-gray-100 rounded-xl shadow-sm border">
      <div className="font-bold text-sm text-indigo-600">{time}</div>
      <Icon className="mx-auto w-10 h-10 my-1 text-blue-500" />
      <div className="font-medium text-lg mt-1">{temp}</div>
    </div>
  );
};

const DailyForecastItem = ({ date, icon, maxTemp, minTemp, pop }) => {
  const DayIcon = getIcon(icon);
  return (
    <div className="text-center p-4 bg-gray-50 rounded-xl shadow-sm border">
      <div className="font-bold text-lg text-indigo-600">
        {new Date(date).toLocaleDateString(undefined, { weekday: 'short' })}
      </div>
      <div className="text-sm text-gray-500 mb-1">
        {new Date(date).toLocaleDateString(undefined, { month: 'numeric', day: 'numeric' })}
      </div>
      <DayIcon className="mx-auto w-12 h-12 text-blue-400" />
      <div className="mt-2 text-sm text-gray-700 font-medium">{Math.round(pop)}% precip</div>
      <div className="font-extrabold mt-1 text-lg">
        {maxTemp} / {minTemp}
      </div>
    </div>
  );
};

export default function DetailedView() {
  const { lat, lon, name } = useParams();
  const decodedName = decodeURIComponent(name);
  const dispatch = useDispatch();
  const unit = useSelector(s => s.settings.unit);
  const { cities, loading, error } = useSelector(s => s.weather);
  const city = cities.find(c => c.name === decodedName);

  useEffect(() => {
    dispatch(fetchCurrentWeather({ lat, lon, name: decodedName, units: unit }));
    dispatch(fetchForecast({ lat, lon, name: decodedName, units: unit }));
  }, [dispatch, lat, lon, decodedName, unit]);

  if (loading || !city) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center">
        <Link to="/" className="absolute top-4 left-4 flex items-center text-indigo-600">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Dashboard
        </Link>
        <Loader2 className="w-10 h-10 animate-spin text-indigo-600" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center">
        <div className="p-6 bg-red-100 text-red-700 rounded-xl shadow max-w-xl text-center">
          <h3 className="text-xl font-bold">API Error</h3>
          <p className="mt-2">{error}</p>
          <Link to="/" className="text-indigo-600 mt-4 inline-block font-semibold">Back</Link>
        </div>
      </div>
    );
  }

  const current = city.current;
  const hourly = city.forecast?.list ?? [];
  const daily = city.daily ?? [];

  const weatherObj = current?.weather?.[0] ?? hourly[0]?.weather?.[0];
  const Icon = getIcon(weatherObj?.icon);
  const temperature = current ? formatTemp(current.main.temp, unit) : '--';

  const windSpeedDisplay = current?.wind?.speed 
    ? unit === 'imperial'
      ? `${Math.round(current.wind.speed * 2.237)} mph`
      : `${Math.round(current.wind.speed * 3.6)} km/h`
    : '--';

  return (
    <div className="min-h-screen bg-linear-to-r from-cyan-50 via-blue-100 to-indigo-200 p-6">
      <div className="max-w-6xl mx-auto">
        <Link to="/" className="flex items-center text-indigo-600 mb-6 font-large">
          <ArrowLeft className="w-10 h-10 mr-2" /> Back to Dashboard
        </Link>

        <div className="bg-white p-6 rounded-xl shadow-lg mb-6 border-b-4 border-indigo-600">
          <div className="flex justify-between items-center flex-wrap">
            <div>
              <h1 className="text-4xl font-extrabold text-gray-800">{decodedName}</h1>
              <p className="text-md text-gray-500">{weatherObj?.description}</p>
              <div className="text-6xl font-black text-indigo-600 mt-4">{temperature}</div>
              <div className="text-md text-gray-600 mt-1">
                Feels like: {formatTemp(current.main.feels_like, unit)}
              </div>
            </div>
            <Icon className="w-32 h-32 text-blue-500" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-lg mb-6 border-b-4 border-indigo-600">
          <h2 className="text-2xl font-bold mb-4">Hourly Forecast (Next 24h)</h2>
          <div className="flex overflow-x-auto gap-4 pb-2">
            {hourly.slice(0,8).map((hour,i)=>(
              <HourlyForecastItem
                key={i}
                time={formatTime(hour.dt,'hour')}
                icon={hour.weather?.[0]?.icon}
                temp={formatTemp(hour.main.temp,unit)}
              />
            ))}
          </div>
        </div>


        <div className="bg-white p-6 rounded-xl shadow-lg mb-6 border-b-4 border-indigo-600">
          <h3 className="text-2xl font-bold mb-4">5–7 Day Forecast</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-4">
            {daily.map((d,i)=>{
              const sample = d.items[Math.floor(d.items.length/2)];
              return (
                <DailyForecastItem
                  key={i}
                  date={d.date}
                  icon={sample?.weather?.[0]?.icon}
                  maxTemp={formatTemp(d.temp_max, unit)}
                  minTemp={formatTemp(d.temp_min, unit)}
                  pop={d.pop_avg}
                />
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <div className="lg:col-span-2 space-y-6">
            <h2 className="text-2xl font-bold">Hourly Trend Visualizations</h2>
            <WeatherChart data={hourly.slice(0,8)} type="temperature" title="Temperature Trend" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <WeatherChart data={hourly.slice(0,8)} type="precipitation" title="Precipitation (%)" />
              <WeatherChart data={hourly.slice(0,8)} type="wind" title="Wind Speed Trend" />
            </div>
          </div>

          <aside className="space-y-6">
            <h2 className="text-2xl font-bold">Detailed Stats</h2>
            <div className="grid grid-cols-2 gap-4">
              <StatCard title="Humidity" value={`${current.main.humidity}%`} Icon={Droplet} />
              <StatCard title="Pressure" value={`${current.main.pressure} hPa`} Icon={Gauge} />
              <StatCard title="Wind Speed" value={windSpeedDisplay} Icon={Wind} />
              <StatCard title="Visibility" value={`${Math.round(current.visibility/1000)} km`} Icon={Eye} />
              <StatCard title="Cloud Cover" value={`${current.clouds.all}%`} Icon={Cloud} />
              <StatCard title="Sunrise" value={formatTime(current.sys.sunrise,'time')} Icon={Sunrise} />
              <StatCard title="Sunset" value={formatTime(current.sys.sunset,'time')} Icon={Sunset} />
            </div>
          </aside>
        </div>

      </div>
    </div>
  );
}
