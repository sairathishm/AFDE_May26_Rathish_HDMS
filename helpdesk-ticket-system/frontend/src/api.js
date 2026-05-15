// Single axios instance used by all page components.
// Override the API base URL by setting VITE_API_URL in a .env file.

import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
});

export default api;
