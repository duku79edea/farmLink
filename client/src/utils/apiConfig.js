import axios from 'axios';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:4040/api',
    timeout: 15000,
    headers: {
        'Content-Type': 'application/json',
    }
})
console.log('FarmLink API URL:', api.defaults.baseURL);

export default api