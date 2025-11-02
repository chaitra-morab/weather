import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';
import { API_KEY, CURRENT_URL, FORECAST_URL } from '../api/config';

// Fetch current weather
export const fetchCurrentWeather = createAsyncThunk(
  'weather/fetchCurrentWeather',
  async ({ lat, lon, name, units = 'metric' }, { rejectWithValue }) => {
    try {
      const res = await axios.get(CURRENT_URL, {
        params: { lat, lon, appid: API_KEY, units }
      });
      return { name, lat, lon, current: res.data };
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);
export const fetchForecast = createAsyncThunk(
  'weather/fetchForecast',
  async ({ lat, lon, name, units = 'metric' }, { rejectWithValue }) => {
    try {
      const res = await axios.get(FORECAST_URL, {
        params: { lat, lon, appid: API_KEY, units }
      });
      return { name, lat, lon, forecast: res.data };
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

function aggregateDaily(list) {
  const map = {};

  list.forEach(item => {
    const date = new Date(item.dt * 1000).toISOString().slice(0, 10);
    if (!map[date]) map[date] = { temps: [], pops: [], items: [] };

    map[date].temps.push(item.main.temp);
    map[date].pops.push(item.pop ?? 0);
    map[date].items.push(item);
  });

  return Object.keys(map).slice(0, 7).map(date => {
    const g = map[date];
    return {
      date,
      temp_min: Math.min(...g.temps),
      temp_max: Math.max(...g.temps),
      pop_avg: Math.round((g.pops.reduce((a, b) => a + b, 0) / g.pops.length) * 100),
      items: g.items       
    };
  });
}


const weatherSlice = createSlice({
  name: 'weather',
  initialState: {
    cities: [],
    quickCards: [],
    loading: false,
    error: null
  },
  reducers: {
    clearError: (s) => { s.error = null; },

    removeQuickCard: (s, action) => {
      const name = action.payload;
      s.quickCards = s.quickCards.filter(q => q.name !== name);
      s.cities = s.cities.filter(c => c.name !== name);
    },

    removeCityByName: (s, action) => {
      const name = action.payload;
      s.cities = s.cities.filter(c => c.name !== name);
      s.quickCards = s.quickCards.filter(q => q.name !== name);
    }
  },

  extraReducers: (b) => {
    b
      .addCase(fetchCurrentWeather.pending, (s) => { s.loading = true; s.error = null; })
      .addCase(fetchCurrentWeather.fulfilled, (s, a) => {
        const idx = s.cities.findIndex(c => c.name === a.payload.name);
        if (idx !== -1) s.cities[idx].current = a.payload.current;
        else s.cities.push({ ...a.payload, forecast: null, daily: [] });
        s.loading = false;
      })

      .addCase(fetchForecast.fulfilled, (s, a) => {
        const { name, forecast } = a.payload;
        const daily = aggregateDaily(forecast.list);

        const idx = s.cities.findIndex(c => c.name === name);
        if (idx !== -1) {
          s.cities[idx].forecast = forecast;
          s.cities[idx].daily = daily;
        } else {
          s.cities.push({ ...a.payload, daily });
        }

        if (!s.quickCards.find(q => q.name === name)) {
          s.quickCards.unshift({ ...a.payload, daily });
        }
        if (s.quickCards.length > 6) s.quickCards.pop();

        s.loading = false;
      })

      .addCase(fetchCurrentWeather.rejected, (s, a) => { s.loading = false; s.error = a.payload; })
      .addCase(fetchForecast.rejected, (s, a) => { s.loading = false; s.error = a.payload; });
  }
});

export const { clearError, removeQuickCard, removeCityByName } = weatherSlice.actions;
export default weatherSlice.reducer;
