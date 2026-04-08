import { Outlet, useLocation } from 'react-router-dom';

import PublicNavbar from '../nav/PublicNavbar.jsx';

export default function PublicLayout() {
  const location = useLocation();
  const isLandingPage = location.pathname === '/';

  return (
    <div className="h-screen bg-white flex flex-col overflow-hidden">
      <PublicNavbar />
      {isLandingPage ? (
        // Landing page scrollable with sticky navbar
        <div className="flex-1 overflow-y-auto">
          <Outlet />
        </div>
      ) : (
        // Auth pages
        <div className="flex-1 overflow-y-auto">
          <Outlet />
        </div>
      )}
    </div>
  );
}
