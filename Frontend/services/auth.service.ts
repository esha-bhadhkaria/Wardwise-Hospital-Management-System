import api from '@/lib/axios'

export interface LoginRequest {
  email: string
  password: string
}

export interface User {
  _id: string
  staffId: string
  name: string
  email: string
  role: {
    name: 'admin' | 'doctor' | 'nurse' | 'supervisor' | 'cleaner' | 'lab_technician' | 'electrician' | 'cook' | 'patient_room'
    permissions: string[]
  }
  assignedWard?: string
  assignedRoom?: string
  status: string
  createdAt?: string
  updatedAt?: string
}

export interface LoginResponse {
  success: boolean
  token: string
  user: User
}

export const authService = {
  login: async (email: string, password: string): Promise<LoginResponse> => {
    const response = await api.post<LoginResponse>('/users/login', { email, password })
    return response.data
  },

  logout: () => {
    if (typeof window !== 'undefined') {
      try {
        sessionStorage.setItem('isLoggingOut', 'true')
        sessionStorage.removeItem('token')
        sessionStorage.removeItem('user')
      } catch (e) {
        console.warn('sessionStorage is not accessible', e)
      }
    }
  },

  getToken: (): string | null => {
    if (typeof window !== 'undefined') {
      try {
        return sessionStorage.getItem('token')
      } catch (e) {
        console.warn('sessionStorage is not accessible', e)
        return null
      }
    }
    return null
  },

  getUser: (): User | null => {
    if (typeof window !== 'undefined') {
      try {
        const user = sessionStorage.getItem('user')
        return user ? JSON.parse(user) : null
      } catch (e) {
        console.warn('sessionStorage is not accessible', e)
        return null
      }
    }
    return null
  },

  setToken: (token: string) => {
    if (typeof window !== 'undefined') {
      try {
        sessionStorage.removeItem('isLoggingOut')
        sessionStorage.setItem('token', token)
      } catch (e) {
        console.warn('sessionStorage is not accessible', e)
      }
    }
  },

  setUser: (user: User) => {
    if (typeof window !== 'undefined') {
      try {
        sessionStorage.setItem('user', JSON.stringify(user))
      } catch (e) {
        console.warn('sessionStorage is not accessible', e)
      }
    }
  },
}
