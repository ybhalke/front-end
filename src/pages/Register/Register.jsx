import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import './Register.css';

function Register() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Validate passwords match
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    try {
      const response = await api.post('/user/register', {
        username,
        email,
        password,
      });

      console.log('Register API response:', response.data);

      if (response.data.success) {
        setSuccess(response.data.message || 'Registration successful! Redirecting to login...');
        setTimeout(() => {
          navigate('/');
        }, 2000);
      }
    } catch (err) {
      console.log('Register API error:', err.response?.data || err.message);
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    }
  };

  return (
    <div className="register-page">
      <div className="register-card">
        <div className="register-card-header">
          <div className="register-avatar-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="8.5" cy="7" r="4" />
              <line x1="20" y1="8" x2="20" y2="14" />
              <line x1="23" y1="11" x2="17" y2="11" />
            </svg>
          </div>
          <h1 className="register-card-title">Create Account</h1>
          <p className="register-card-subtitle">Sign up and secure your financial future.</p>
        </div>

        {error && <p className="register-error">{error}</p>}
        {success && <p className="register-success">{success}</p>}

        <form className="register-form" onSubmit={handleSubmit}>
          <div className="register-field">
            <label className="register-label" htmlFor="reg-username">Username</label>
            <input id="reg-username" className="register-input" type="text" placeholder="johndoe" value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" required />
          </div>

          <div className="register-field">
            <label className="register-label" htmlFor="reg-email">Email Address</label>
            <input id="reg-email" className="register-input" type="email" placeholder="name@company.com" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
          </div>

          <div className="register-field">
            <label className="register-label" htmlFor="reg-password">Password</label>
            <input id="reg-password" className="register-input" type="password" placeholder="••••••••••" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" required />
          </div>

          <div className="register-field">
            <label className="register-label" htmlFor="reg-confirm">Confirm Password</label>
            <input id="reg-confirm" className={`register-input${error && error.includes('match') ? ' register-input-error' : ''}`} type="password" placeholder="••••••••••" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} autoComplete="new-password" required />
          </div>

          <div className="register-checkbox-row">
            <input id="reg-terms" className="register-checkbox" type="checkbox" checked={agreeTerms} onChange={(e) => setAgreeTerms(e.target.checked)} />
            <label className="register-checkbox-label" htmlFor="reg-terms">
              I agree to the <a href="#">Terms of Service</a> and <a href="#">Privacy Policy</a>.
            </label>
          </div>

          <button id="register-submit-btn" className="register-btn-primary" type="submit">Create Account</button>
        </form>

        <p className="register-login-prompt">
          Already have an account? <Link to="/">Log in</Link>
        </p>
      </div>
    </div>
  );
}

export default Register;
