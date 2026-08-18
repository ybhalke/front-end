import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // accessToken lives in memory only — never in localStorage
  const [accessToken, setAccessToken] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  /** Decode user info from JWT payload */
  const decodeAndSetUser = (token) => {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      setUser({
        id: payload.sub,
        email: payload.email,
        username: payload.username,
      });
    } catch {
      setUser(null);
    }
  };

  // On mount, try to restore the session using the refresh token
  useEffect(() => {
    const refreshToken = localStorage.getItem('refreshToken');
    if (!refreshToken) {
      setLoading(false);
      return;
    }

    // Restore the in-memory access token using the persisted refresh token.
    axios.post('http://localhost:5075/api/user/refresh-token', {
      AccessToken: null,
      RefreshToken: refreshToken,
    })
      .then((res) => {
        const data = res.data.Data || res.data.data || res.data;
        const newAccessToken = data.AccessToken || data.accessToken;
        const newRefreshToken = data.RefreshToken || data.refreshToken;
        if (newAccessToken) {
          setAccessToken(newAccessToken);
          if (newRefreshToken) localStorage.setItem('refreshToken', newRefreshToken);
          decodeAndSetUser(newAccessToken);
          console.log('Session restored from refresh token.');
        }
      })
      .catch(() => {
        // Refresh token is invalid/expired — user must log in again
        localStorage.removeItem('refreshToken');
        console.log('Refresh token expired, session not restored.');
      })
      .finally(() => setLoading(false));
  }, []);

  /**
   * Called after a successful login API response.
   */
  const login = useCallback((data) => {
    const newAccessToken = data.AccessToken || data.accessToken;
    const newRefreshToken = data.RefreshToken || data.refreshToken;
    setAccessToken(newAccessToken);
    localStorage.setItem('refreshToken', newRefreshToken);
    decodeAndSetUser(newAccessToken);
  }, []);

  /**
   * Called by the axios interceptor when tokens are refreshed.
   */
  const handleTokenRefreshed = useCallback((data) => {
    const newAccessToken = data.AccessToken || data.accessToken;
    const newRefreshToken = data.RefreshToken || data.refreshToken;
    setAccessToken(newAccessToken);
    if (newRefreshToken) localStorage.setItem('refreshToken', newRefreshToken);
    decodeAndSetUser(newAccessToken);
  }, []);

  /**
   * Clear everything on logout.
   */
  const logout = useCallback(() => {
    setAccessToken(null);
    setUser(null);
    localStorage.removeItem('refreshToken');
  }, []);

  const isAuthenticated = !!accessToken;

  return (
    <AuthContext.Provider value={{
      accessToken, user, isAuthenticated, loading,
      login, logout, handleTokenRefreshed,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
