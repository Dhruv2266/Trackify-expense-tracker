import axios from 'axios';

// Create an Axios instance
const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api', // Fast API default port
    headers: {
        'Content-Type': 'application/json',
    },
});

export default api;
