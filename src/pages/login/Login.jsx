import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';
import './Login.css';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [keepLoggedIn, setKeepLoggedIn] = useState(false);
  const [error, setError] = useState('');

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const response = await api.post('/user/login', {
        email,
        password,
      });

      console.log('Login API response:', response.data);

      if (response.data.Success || response.data.success) {
        // Store tokens via AuthContext
        login(response.data.Data || response.data.data);
        navigate('/dashboard');
      }
    } catch (err) {
      console.log('Login API error:', err.response?.data || err.message);
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-card-header">
          <h1 className="login-card-title">Sign In</h1>
          <p className="login-card-subtitle">Access your secure financial dashboard</p>
        </div>

        {error && <p className="login-error">{error}</p>}

        <form className="login-form" onSubmit={handleSubmit}>
          <div className="login-field">
            <label className="login-label" htmlFor="login-email">Email Address</label>
            <input id="login-email" className="login-input" type="email" placeholder="name@company.com" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
          </div>

          <div className="login-field">
            <div className="login-label-row">
              <label className="login-label" htmlFor="login-password">Password</label>
              <a href="#" className="login-forgot-link">Forgot Password?</a>
            </div>
            <input id="login-password" className="login-input" type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
          </div>

          <div className="login-checkbox-row">
            <input id="login-keep" className="login-checkbox" type="checkbox" checked={keepLoggedIn} onChange={(e) => setKeepLoggedIn(e.target.checked)} />
            <label className="login-checkbox-label" htmlFor="login-keep">Keep me logged in</label>
          </div>

          <button id="login-submit-btn" className="login-btn-primary" type="submit">Login</button>
        </form>

        <div className="login-divider">
          <span className="login-divider-text">Don&apos;t have an account?</span>
        </div>
        <Link to="/register">
          <button id="login-signup-btn" className="login-btn-secondary" type="button">Sign up</button>
        </Link>
      </div>
    </div>
  );
}

export default Login;
