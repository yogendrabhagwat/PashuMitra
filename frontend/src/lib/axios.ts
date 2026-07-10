import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const apiClient = axios.create({
  baseURL: API_URL,
  withCredentials: true, // Enables cookies for refresh token
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to attach Authorization and X-Farm-ID headers
apiClient.interceptors.request.use(
  (config) => {
    // 1. Get access token from localStorage (or state store)
    const token = localStorage.getItem('accessToken');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // 2. Get active farm ID from localStorage (or state store)
    const activeFarmId = localStorage.getItem('activeFarmId');
    if (activeFarmId && config.headers) {
      config.headers['X-Farm-ID'] = activeFarmId;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor to handle token refresh and unauthorized access
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Check if error is 401 and we haven't retried yet
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        // Attempt to call the refresh token endpoint
        const response = await axios.post(
          `${API_URL}/auth/refresh`,
          {},
          { withCredentials: true }
        );

        const { accessToken } = response.data;
        
        // Save new access token
        localStorage.setItem('accessToken', accessToken);

        // Retry the original request with the new token
        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        }
        return apiClient(originalRequest);
      } catch (refreshError) {
        // Refresh token failed -> Log out the user
        localStorage.removeItem('accessToken');
        localStorage.removeItem('activeFarmId');
        
        // Redirect to login if in browser context
        if (typeof window !== 'undefined') {
          window.location.href = '/login';
        }
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);
