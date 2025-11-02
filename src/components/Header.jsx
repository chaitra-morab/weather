import React from 'react';
export default function Header() {
  return (
    <header className="w-full p-4 bg-white border-b-4 border-indigo-600 text-black shadow-md">
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        <h1 className="text-2xl font-extrabold">Weather Analytics Dashboard</h1>
        
      </div>
    </header>
  );
}