import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar.jsx';

export function RootLayout() {
  return (
    <div className="app-shell">
      <Navbar />
      <main className="container app-content">
        <Outlet />
      </main>
    </div>
  );
}
