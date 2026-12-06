import axios from 'axios'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000/api'

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
})

// Axios interceptor to add token to all requests
api.interceptors.request.use((config) => {
  let token = null
  if (typeof window !== 'undefined') {
    try {
      token = sessionStorage.getItem('token')
    } catch (e) {
      console.warn('sessionStorage is not accessible', e)
    }
  }
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Handle response errors globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (typeof window !== 'undefined') {
      const isLoggingOut = sessionStorage.getItem('isLoggingOut') === 'true'
      if (error.response?.status === 401) {
        sessionStorage.removeItem('token')
        sessionStorage.removeItem('user')
        if (!isLoggingOut) {
          // Dispatch a custom event so the toast provider can pick it up
          window.dispatchEvent(new CustomEvent('auth:session-expired'))
        }
        // Small delay so the event fires before redirect
        setTimeout(() => {
          const basePath = process.env.NEXT_PUBLIC_BASE_PATH || ''
          sessionStorage.removeItem('isLoggingOut')
          window.location.href = `${basePath}/login`
        }, 100)
      } else if (error.response?.status === 403) {
        if (!isLoggingOut) {
          window.dispatchEvent(new CustomEvent('auth:access-denied'))
        }
      }
    }
    return Promise.reject(error)
  }
)

export default api
