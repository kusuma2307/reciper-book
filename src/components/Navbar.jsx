import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Logo from './Logo';

function initials(nameOrEmail) {
  if (!nameOrEmail) return '?';
  const name = nameOrEmail.trim();
  if (name.includes('@')) return name[0].toUpperCase();
  const parts = name.split(/\s+/);
  return (parts[0][0] + (parts[1]?.[0] || '')).toUpperCase();
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Hide navbar on full-screen auth pages
  if (location.pathname === '/login' || location.pathname === '/signup') return null;

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <nav className="nav">
      <Logo />

      <div className="nav-links">
        <NavLink to="/" end>Explore</NavLink>
        <NavLink to="/categories">Categories</NavLink>
        {user && <NavLink to="/add">Add Recipe</NavLink>}
        {user && <NavLink to="/my-recipes">My Recipes</NavLink>}
      </div>

      <div className="nav-actions">
        {user ? (
          <>
            <Link to="/favorites" className="btn ghost" title="Favorites" style={{ padding: '0.5rem 0.75rem' }}>Saved</Link>
            <div className="avatar" title={user.displayName || user.email}>{initials(user.displayName || user.email)}</div>
            <button className="btn secondary small" onClick={handleLogout}>Log out</button>
          </>
        ) : (
          <Link to="/login" className="btn primary">Sign in</Link>
        )}
      </div>
    </nav>
  );
}
