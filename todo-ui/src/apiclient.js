import axios from 'axios';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
  timeout: 10000,
});

export function setApiToken(token) {
  if (token) apiClient.defaults.headers.common.Authorization = `Bearer ${token}`;
  else delete apiClient.defaults.headers.common.Authorization;
}

export function apiError(error) {
  return error.response?.data?.message ||
    (error.response ? 'The request failed. Please try again.' : 'Cannot reach the server. Check your connection and backend.');
}

export default apiClient;
