import axios from 'axios';

/**
 * Pre-configured axios instance.
 * - Base URL points to the backend
 * - Request interceptor attaches the accessToken from memory
 * - Response interceptor handles 401 → refresh token flow
 */
const api = axios.create({
  baseURL: 'http://localhost:5075/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// --- Token getter/setter (set externally from App.jsx to avoid circular deps) ---
let getAccessToken = () => null;
let onTokenRefreshed = null; // callback to update AuthContext with new tokens
let onRefreshFailed = null;  // callback to logout on refresh failure

export function setTokenGetter(fn) {
  getAccessToken = fn;
}

export function setTokenRefreshCallbacks(onRefreshed, onFailed) {
  onTokenRefreshed = onRefreshed;
  onRefreshFailed = onFailed;
}

// --- Request Interceptor ---
api.interceptors.request.use(
  (config) => {
    const token = getAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    console.log(`[Axios] ${config.method?.toUpperCase()} ${config.url} | Token: ${token ? 'attached ✓' : 'MISSING ✕'}`);
    return config;
  },
  (error) => Promise.reject(error)
);

// --- Response Interceptor (401 → refresh) ---
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Only attempt refresh on 401 and if we haven't already retried
    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        // Queue requests while refresh is in progress
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return api(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      const refreshToken = localStorage.getItem('refreshToken');
      if (!refreshToken) {
        isRefreshing = false;
        if (onRefreshFailed) onRefreshFailed();
        return Promise.reject(error);
      }

      try {
        // Call the refresh-token endpoint
        const res = await axios.post('http://localhost:5075/api/user/refresh-token', {
          AccessToken: getAccessToken() || '',
          RefreshToken: refreshToken,
        });

        const data = res.data.Data || res.data.data || res.data;
        const newAccessToken = data.AccessToken || data.accessToken;
        const newRefreshToken = data.RefreshToken || data.refreshToken;

        // Update tokens via callback
        if (onTokenRefreshed) {
          onTokenRefreshed({ AccessToken: newAccessToken, RefreshToken: newRefreshToken });
        }

        // Retry queued requests with new token
        processQueue(null, newAccessToken);

        // Retry the original request
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        if (onRefreshFailed) onRefreshFailed();
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default api;
