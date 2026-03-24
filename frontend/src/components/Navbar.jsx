import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';

const getUserInitials = (fullName) => {
  if (!fullName) {
    return 'JV';
  }

  const parts = fullName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2);

  if (parts.length === 0) {
    return 'JV';
  }

  return parts.map((item) => item.charAt(0).toUpperCase()).join('');
};

export function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const navClass = ({ isActive }) => (isActive ? 'nav-link active' : 'nav-link');

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!menuOpen) {
      return undefined;
    }

    const handleOutsideClick = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };

    window.addEventListener('mousedown', handleOutsideClick);
    window.addEventListener('keydown', handleEscape);

    return () => {
      window.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [menuOpen]);

  const dropdownItems = useMemo(
    () => [
      { id: 'profile', label: 'Profile', to: '/dashboard#profile' },
      { id: 'saved', label: 'Saved Jobs', to: '/dashboard#saved-jobs' },
      { id: 'applications', label: 'Applications', to: '/dashboard#applications' },
      { id: 'messages', label: 'Messages', to: user?.role === 'job_seeker' ? '/messages' : '/dashboard' }
    ],
    [user?.role]
  );

  const handleLogout = () => {
    setMenuOpen(false);
    logout();
    navigate('/');
  };

  return (
    <header className="topbar">
      <div className="container topbar-inner">
        <Link to="/" className="brand">
          JobVista
        </Link>

        <nav className="topnav">
          <NavLink to="/" className={navClass}>
            Home
          </NavLink>

          {isAuthenticated && (
            <>
              <NavLink to="/dashboard" className={navClass}>
                Dashboard
              </NavLink>
              {user?.role === 'job_seeker' && (
                <NavLink to="/resume-generator" className={navClass}>
                  Resume Builder
                </NavLink>
              )}
              {user?.role === 'job_seeker' && (
                <NavLink to="/messages" className={navClass}>
                  Messages
                </NavLink>
              )}
              {user?.role === 'recruiter' && (
                <NavLink to="/post-job" className={navClass}>
                  Post Job
                </NavLink>
              )}
            </>
          )}
        </nav>

        <div className="topbar-actions">
          {isAuthenticated ? (
            <div className="user-menu" ref={menuRef}>
              <button
                type="button"
                className={menuOpen ? 'avatar-trigger open' : 'avatar-trigger'}
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
              >
                <span className="avatar-circle">{getUserInitials(user?.fullName)}</span>
                <span className="user-badge">{user?.fullName}</span>
                <span className="avatar-caret">v</span>
              </button>

              {menuOpen && (
                <div className="user-dropdown" role="menu">
                  {dropdownItems.map((item) => (
                    <Link
                      key={item.id}
                      to={item.to}
                      className="dropdown-item"
                      role="menuitem"
                      onClick={() => setMenuOpen(false)}
                    >
                      {item.label}
                    </Link>
                  ))}
                  <button type="button" className="dropdown-item danger" onClick={handleLogout} role="menuitem">
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost">
                Login
              </Link>
              <Link to="/register" className="btn btn-primary">
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
