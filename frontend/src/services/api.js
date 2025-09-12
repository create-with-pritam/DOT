import axios from 'axios';

const API_BASE_URL = 'http://localhost:4000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// User API
export const userAPI = {
  // Create user
  createUser: async (userData) => {
    const response = await api.post('/api/users/user', userData);
    return response.data;
  },

  // Get user by ID or email
  getUser: async (params) => {
    const response = await api.get('/api/users/user', { params });
    return response.data;
  },

  // Get all users
  getAllUsers: async () => {
    const response = await api.get('/api/users/users');
    return response.data;
  },

  // Update user
  updateUser: async (params, userData) => {
    const response = await api.put('/api/users/user', userData, { params });
    return response.data;
  },

  // Delete user
  deleteUser: async (params) => {
    const response = await api.delete('/api/users/user', { params });
    return response.data;
  },
};

// Weather API
export const weatherAPI = {
  // Fetch weather data
  fetchWeather: async (lat, lon) => {
    const response = await api.get('/api/weather/fetch', {
      params: { lat, lon }
    });
    return response.data;
  },

  // Get all weather data
  getAllWeather: async () => {
    const response = await api.get('/api/weather/all');
    return response.data;
  },
};

// Sensor API
export const sensorAPI = {
  // Add sensor data
  addSensorData: async (sensorData) => {
    const response = await api.post('/api/sensors/insert', sensorData);
    return response.data;
  },

  // Get sensor data
  getSensorData: async () => {
    const response = await api.get('/api/sensors/fetch');
    return response.data;
  },
};

// Analytics API
export const analyticsAPI = {
  // Get analytics data
  getAnalytics: async () => {
    const response = await api.get('/analytics/analytics/fetch');
    return response.data;
  },

  // Upload analytics data
  uploadAnalytics: async (analyticsData) => {
    const response = await api.post('/analytics/analytics/upload', analyticsData);
    return response.data;
  },
};

export default api;
