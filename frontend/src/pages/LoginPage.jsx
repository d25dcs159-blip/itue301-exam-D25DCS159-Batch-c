import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/api';
import { useAuth } from '../context/AuthContext';

function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('patient');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Please enter both email and password.');
      return;
    }

    if (isRegisterMode && !name.trim()) {
      setError('Please enter your full name to register.');
      return;
    }

    setLoading(true);
    try {
      const endpoint = isRegisterMode
        ? '/api/v1/auth/register'
        : '/api/v1/auth/login';

      const payload = isRegisterMode
        ? {
            name: name.trim(),
            email: email.trim(),
            password,
            role,
          }
        : {
            email: email.trim(),
            password,
          };

      const response = await api.post(endpoint, payload);
      const data = response.data?.data || response.data;
      const userData = data.user || {
        name: name.trim() || email.split('@')[0],
        email: email.trim(),
      };
      const userRole = data.role || userData.role || 'patient';

      login({
        user: userData,
        token: data.token,
        role: userRole,
      });

      if (userRole === 'doctor') {
        navigate('/doctor');
      } else {
        navigate('/book');
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          'Authentication failed. Please check your credentials and server connection.'
      );
    } finally {
      setLoading(false);
    }
  };

  const toggleMode = () => {
    setIsRegisterMode((prev) => !prev);
    setError('');
  };

  return (
    <section className="page-container auth-page">
      <div className="card auth-card">
        <h1 className="page-title">
          {isRegisterMode ? 'Create MediSlot Account' : 'Patient & Doctor Login'}
        </h1>
        <p className="page-subtitle">
          {isRegisterMode
            ? 'Register to book clinic appointments online.'
            : 'Sign in to manage your clinic appointments.'}
        </p>

        {error && <p className="alert-error">{error}</p>}

        <form onSubmit={handleSubmit} className="form-stack">
          {isRegisterMode && (
            <div className="form-group">
              <label htmlFor="name">Full Name</label>
              <input
                id="name"
                type="text"
                placeholder="Enter your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
          )}

          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {isRegisterMode && (
            <div className="form-group">
              <label htmlFor="role">Account Role</label>
              <select
                id="role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              >
                <option value="patient">Patient</option>
                <option value="doctor">Doctor</option>
              </select>
            </div>
          )}

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading
              ? 'Please wait...'
              : isRegisterMode
                ? 'Register'
                : 'Login'}
          </button>
        </form>

        <div className="auth-toggle">
          <span>
            {isRegisterMode
              ? 'Already have an account?'
              : 'New to MediSlot Clinic?'}
          </span>
          <button
            type="button"
            className="btn-link"
            onClick={toggleMode}
          >
            {isRegisterMode ? 'Back to Login' : 'Register here'}
          </button>
        </div>
      </div>
    </section>
  );
}

export default LoginPage;
