import axios from 'axios';

// Instancia para el servicio de Autenticación (Puerto 8080)
export const authApi = axios.create({
    baseURL: 'http://localhost:8096/auth'
});

// Instancia para el servicio de Cursos (Puerto 8081)
export const coursesApi = axios.create({
    baseURL: 'http://localhost:8097'
});

// === INTERCEPTOR MÁGICO ===
// Esto inyecta el token en las peticiones a Cursos automáticamente
coursesApi.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Manejo de expiración de sesión (401)
coursesApi.interceptors.response.use(
    response => response,
    error => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('username');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);