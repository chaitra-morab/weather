import { configureStore } from '@reduxjs/toolkit';
import settingsReducer from './settingsSlice';
import weatherReducer from './weatherSlice';

export const store = configureStore({
  reducer: {
    settings: settingsReducer,
    weather: weatherReducer,
  },
});