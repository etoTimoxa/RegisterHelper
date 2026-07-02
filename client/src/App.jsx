import { Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import HomePage from './pages/HomePage';
import RegisterPage from './pages/RegisterPage';
import BadgePage from './pages/BadgePage';
import CheckinPage from './pages/CheckinPage';
import AdminPage from './pages/AdminPage';

function NavLink({ to, children }) {
  const location = useLocation();
  const isActive = location.pathname === to;

  return (
    <Link to={to} className={isActive ? 'nav-link active' : 'nav-link'}>
      {children}
    </Link>
  );
}

function AppShell() {
  const location = useLocation();
  const hideShell =
    location.pathname === '/' ||
    location.pathname.includes('/host/');

  return (
    <div className="app">
      {!hideShell && (
        <nav className="app-nav no-print">
          <Link to="/" className="nav-brand">QR-регистрация</Link>
          <div className="nav-links">
            <NavLink to="/register">Регистрация</NavLink>
          </div>
        </nav>
      )}

      <main className={hideShell ? 'app-main app-main--full' : 'app-main'}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/badge" element={<BadgePage />} />
          <Route path="/checkin" element={<CheckinPage />} />
          <Route path="/event/:eventId/host/:hostToken" element={<AdminPage />} />
          <Route path="/admin" element={<Navigate to="/" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {!hideShell && (
        <footer className="app-footer no-print">
          <p>QR-регистрация — полностью клиентское приложение без сервера</p>
        </footer>
      )}
    </div>
  );
}

export default function App() {
  return <AppShell />;
}
