import React from 'react';
import { Sun, Cloud, CloudRain, CloudSnow, CloudLightning } from 'lucide-react';

export function formatTemp(value, unit = 'metric') {
  if (value === undefined || value === null) return '--';
  return unit === 'imperial' ? `${Math.round(value)}°F` : `${Math.round(value)}°C`;
}
export function degToCardinal(deg) {
  if (deg === undefined || deg === null) return '';
  const dirs = ['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW'];
  return dirs[Math.round(deg / 22.5) % 16];
}
export function formatPrecip(pop = 0) {
  return `${Math.round(pop * 100)}%`;
}

export function getIcon(iconCode) {
  const code = iconCode ? iconCode.slice(0,2) : '03';
  switch (code) {
    case '01': return (props) => <Sun {...props} />;  
    case '02':
    case '03':
    case '04':
    case '50': return (props) => <Cloud {...props} />; 
    case '09':
    case '10': return (props) => <CloudRain {...props} />; 
    case '11': return (props) => <CloudLightning {...props} />; 
    case '13': return (props) => <CloudSnow {...props} />; 
    default: return (props) => <Cloud {...props} />;
  }
}

export function formatTime(unix, mode='time') {
  if (!unix) return '--';
  const d = new Date(unix * 1000);
  if (mode === 'daily') return d.toLocaleDateString([], { weekday: 'short' });
  if (mode === 'hour') return d.toLocaleTimeString([], { hour: '2-digit' });
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}
