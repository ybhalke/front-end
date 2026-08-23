import { useEffect, useRef } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { setTokenGetter, setTokenRefreshCallbacks } from './api/axios';
import AppLayout from './components/Layout/AppLayout';
import Login from './pages/Login/Login';
import Register from './pages/Register/Register';
import Dashboard from './pages/Dashboard/Dashboard';
import Brokers from './pages/Brokers/Brokers';
import AddTrade from './pages/AddTrade/AddTrade';
import Portfolio from './pages/Portfolio/Portfolio';
import ZerodhaCallback from './pages/ZerodhaCallback/ZerodhaCallback';
import './App.css';

function App() {
  const { accessToken, isAuthenticated, loading, handleTokenRefreshed, logout } = useAuth();

  // Use a ref so the interceptor always reads the latest token
  const tokenRef = useRef(accessToken);
  tokenRef.current = accessToken;

  useEffect(() => {
    setTokenGetter(() => tokenRef.current);
  }, []);

  // Wire refresh callbacks once
  useEffect(() => {
    setTokenRefreshCallbacks(handleTokenRefreshed, logout);
  }, [handleTokenRefreshed, logout]);

  if (loading) return null;

  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login />} />
      <Route path="/register" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Register />} />

      {/* Zerodha OAuth callback — must be public so Zerodha's redirect lands here
          even before the in-memory accessToken is restored from the refresh token */}
      <Route path="/zerodha/callback" element={<ZerodhaCallback />} />

      {/* Protected routes inside AppLayout */}
      <Route element={isAuthenticated ? <AppLayout /> : <Navigate to="/" replace />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/brokers" element={<Brokers />} />
        <Route path="/trades" element={<PlaceholderPage title="Trades" />} />
        <Route path="/add-trade" element={<AddTrade />} />
        <Route path="/portfolio" element={<Portfolio />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

/** Temporary placeholder for pages not yet built */
function PlaceholderPage({ title }) {
  return (
    <div style={{ textAlign: 'center', padding: '4rem 1rem', color: 'var(--color-text-muted)' }}>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-text-primary)', marginBottom: '0.5rem' }}>{title}</h1>
      <p>This page is coming soon.</p>
    </div>
  );
}

export default App;
