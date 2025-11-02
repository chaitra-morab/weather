import React from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { formatTime } from '../../utils/helpers';

const WeatherChart = ({ data = [], type='temperature', title }) => {
  if (!Array.isArray(data) || data.length === 0) return (
    <div className="bg-white p-4 rounded-xl shadow h-64 flex items-center justify-center text-gray-500">
        No forecast data available for charts.
    </div>
  );
  
  const dataset = data.map(item => ({
    time: formatTime(item.dt, 'time'),
    temp: item.main?.temp ?? item.temp,
    feels_like: item.main?.feels_like ?? item.feels_like,
    pop: item.pop !== undefined ? Math.round(item.pop * 100) : 0, 
    wind: item.wind?.speed ?? item.wind_speed,
  }));

  const chartStyles = {
    fontFamily: 'system-ui, sans-serif',
    fontSize: '12px',
  };

  if (type === 'temperature') {
    return (
      <div className="bg-white p-4 rounded-xl shadow border-b-4 border-indigo-600">
        <h4 className="font-semibold mb-2">{title}</h4>
        <ResponsiveContainer width="100%" height={260}>
          <LineChart data={dataset} style={chartStyles}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
            <XAxis dataKey="time" minTickGap={20} />
            <YAxis domain={['auto', 'auto']} />
            <Tooltip 
                formatter={(value, name) => [`${Math.round(value)}${name === 'pop' ? '%' : '°'}`, name === 'temp' ? 'Temperature' : name === 'feels_like' ? 'Feels Like' : name ]}
            />
            <Line type="monotone" dataKey="temp" name="Temp" stroke="#4f46e5" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="feels_like" name="Feels Like" stroke="#06b6d4" strokeWidth={1.5} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    );
  }

  if (type === 'precipitation') {
    return (
      <div className="bg-white p-4 rounded-xl shadow border-b-4 border-indigo-600">
        <h4 className="font-semibold mb-2">{title} (Probability %)</h4>
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={dataset} style={chartStyles}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
            <XAxis dataKey="time" />
            <YAxis tickFormatter={(value) => `${value}%`} />
            <Tooltip formatter={(value) => [`${value}%`, 'Probability']} />
            <Area type="monotone" dataKey="pop" stroke="#06b6d4" fill="#bfdbfe" fillOpacity={0.8} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    );
  }

  if (type === 'wind') {
    return (
      <div className="bg-white p-4 rounded-xl shadow border-b-4 border-indigo-600">
        <h4 className="font-semibold mb-2">{title} (m/s)</h4>
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={dataset} style={chartStyles}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
            <XAxis dataKey="time" />
            <YAxis />
            <Tooltip formatter={(value) => [`${value} m/s`, 'Wind Speed']} />
            <Line type="monotone" dataKey="wind" stroke="#f97316" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    );
  }

  return null;
};

export default WeatherChart;