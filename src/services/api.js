import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
})

// Attach JWT token to every request automatically
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token')
    if (token) config.headers.Authorization = `Bearer ${token}`
    return config
  },
  (error) => Promise.reject(error)
)

// If token expired (401), clear storage and redirect to login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('access_token')
      localStorage.removeItem('refresh_token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// ── Auth ──
export const authAPI = {
  register: (data) => api.post('/api/auth/register/', data),
  login:    (data) => api.post('/api/auth/login/', data),
}

// ── Patients ──
export const patientAPI = {
  getAll:   ()       => api.get('/api/patients/'),
  getById:  (id)     => api.get(`/api/patients/${id}/`),
  create:   (data)   => api.post('/api/patients/', data),
  update:   (id, data) => api.put(`/api/patients/${id}/`, data),
  delete:   (id)     => api.delete(`/api/patients/${id}/`),
}

// ── Doctors ──
export const doctorAPI = {
  getAll:   ()       => api.get('/api/doctors/'),
  getById:  (id)     => api.get(`/api/doctors/${id}/`),
  create:   (data)   => api.post('/api/doctors/', data),
  update:   (id, data) => api.put(`/api/doctors/${id}/`, data),
  delete:   (id)     => api.delete(`/api/doctors/${id}/`),
}

// ── Mappings ──
export const mappingAPI = {
  getAll:       ()            => api.get('/api/mappings/'),
  getByPatient: (patientId)   => api.get(`/api/mappings/${patientId}/`),
  create:       (data)        => api.post('/api/mappings/', data),
  delete:       (id)          => api.delete(`/api/mappings/delete/${id}/`),
}

export default api