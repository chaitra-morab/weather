import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import DetailedView from './pages/DetailedView';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Dashboard/>}/>
      <Route path="/detail/:lat/:lon/:name" element={<DetailedView/>}/>
    </Routes>
  );
}