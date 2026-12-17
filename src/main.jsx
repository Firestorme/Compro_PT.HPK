import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import ComproPage from './compro.jsx';
import AdminPage from './admin.jsx';
import { getProjects, getCompanyLogo, updateDynamicSEOSchema } from './storage.js';
import './index.css';

function syncInitialSEO() {
  const visibleProjects = getProjects().filter((project) => !project.hidden);
  const logoUrl = getCompanyLogo();
  updateDynamicSEOSchema(visibleProjects, logoUrl);
  document.title = 'PT HAKA PERKASA KONSTRUKSI';
}

function RootRouter() {
  const checkIsAdmin = () => {
    const hash = window.location.hash.toLowerCase();
    const params = new URLSearchParams(window.location.search);
    return hash.startsWith('#/admin') || params.get('page') === 'admin';
  };

  const [isAdminRoute, setIsAdminRoute] = useState(checkIsAdmin);

  useEffect(() => {
    syncInitialSEO();
    const handleRouteChange = () => setIsAdminRoute(checkIsAdmin());
    window.addEventListener('hashchange', handleRouteChange);
    window.addEventListener('popstate', handleRouteChange);
    return () => {
      window.removeEventListener('hashchange', handleRouteChange);
      window.removeEventListener('popstate', handleRouteChange);
    };
  }, []);

  return isAdminRoute ? <AdminPage /> : <ComproPage />;
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <RootRouter />
  </React.StrictMode>
);