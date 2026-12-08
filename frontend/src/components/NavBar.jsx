import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function NavBar() {
  const { user, token, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="navbar-brand">
        <Link to="/" className="brand-link">
          MediSlot Clinic
        </Link>
      </div>

      <nav className="navbar-links">
        <Link to="/" className="nav-link">
          Login
        </Link>
        <Link to="/book" className="nav-link">
          Book Appointment
        </Link>
        <Link to="/my-appointments" className="nav-link">
          My Appointments
        </Link>
        {role === 'doctor' && (
          <Link to="/doctor" className="nav-link nav-link-doctor">
            Doctor Panel
          </Link>
        )}
      </nav>

      {token && (
        <div className="navbar-user">
          <span className="user-badge">
            {user?.name || user?.email || 'User'} ({role})
          </span>
          <button type="button" className="btn-logout" onClick={handleLogout}>
            Logout
          </button>
        </div>
      )}
    </header>
  );
}

export default NavBar;
