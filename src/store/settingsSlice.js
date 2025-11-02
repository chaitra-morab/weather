import { createSlice } from '@reduxjs/toolkit';

const savedFavorites = JSON.parse(localStorage.getItem('favoriteCities')) || [];
const savedUnit = localStorage.getItem('unit') || 'metric';

const settingsSlice = createSlice({
  name: 'settings',
  initialState: {
    unit: savedUnit,
    favoriteCities: savedFavorites
  },
  reducers: {
    toggleUnit: (state) => {
      state.unit = state.unit === 'metric' ? 'imperial' : 'metric';
      localStorage.setItem('unit', state.unit);
    },

    addFavorite: (state, action) => {
      const { name, lat, lon } = action.payload;
      if (!state.favoriteCities.find(c => c.name === name)) {
        state.favoriteCities.push({ name, lat, lon });
        localStorage.setItem('favoriteCities', JSON.stringify(state.favoriteCities));
      }
    },

    removeFavorite: (state, action) => {
      const cityName = action.payload;
      state.favoriteCities = state.favoriteCities.filter(c => c.name !== cityName);
      localStorage.setItem('favoriteCities', JSON.stringify(state.favoriteCities));
    }
  }
});

export const { toggleUnit, addFavorite, removeFavorite } = settingsSlice.actions;
export default settingsSlice.reducer;
