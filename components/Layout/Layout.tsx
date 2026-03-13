import React from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';

export const Layout: React.FC = () => {
  return (
    <div className="min-h-screen bg-netflix-black text-white font-sans selection:bg-netflix-red selection:text-white">
      <Navbar />
      <main className="pb-20">
        <Outlet />
      </main>
      <footer className="py-8 px-12 text-center text-gray-500 text-sm bg-black">
        <p>&copy; 2024 VibeCast AI. All rights reserved.</p>
      </footer>
    </div>
  );
};