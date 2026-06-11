const API_BASE = import.meta.env.VITE_API_BASE ?? 'http://localhost:5000/api';

export const http = async (path, options = {}) => {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Request failed' }));
    throw new Error(error.message || 'Request failed');
  }
  return response.json();
};

export const getAuthHeader = () => {
  const token = localStorage.getItem('hrms_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const httpWithAuth = async (path, options = {}) => {
  return http(path, {
    ...options,
    headers: {
      ...getAuthHeader(),
      ...options.headers,
    },
  });
};
