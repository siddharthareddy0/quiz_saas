import { Outlet } from 'react-router-dom';

import AppNavbar from '../nav/AppNavbar.jsx';

export default function AppLayout() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-white">
      <AppNavbar />
      <main className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>
    </div>
  );
}
