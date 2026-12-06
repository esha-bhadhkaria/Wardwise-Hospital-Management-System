import api from '@/lib/axios'

export interface UserRecord {
  _id: string
  staffId: string
  name: string
  email: string
  role: {
    name: 'admin' | 'doctor' | 'nurse' | 'supervisor' | 'cleaner' | 'lab_technician' | 'electrician' | 'cook' | 'patient_room'
    permissions: string[]
  }
  assignedWard?: string
  status: 'active' | 'inactive' | 'suspended'
  createdAt: string
  updatedAt: string
}

export interface UsersResponse {
  success: boolean
  count: number
  totalUsers: number
  currentPage: number
  totalPages: number
  limit: number
  data: UserRecord[]
}

export interface CreateUserRequest {
  staffId?: string
  name: string
  email: string
  password: string
  role: {
    name: string
    permissions?: string[]
  }
  assignedWard?: string
  status?: 'active' | 'inactive' | 'suspended'
}

export const userService = {
  getUsers: async (
    page = 1,
    limit = 10,
    filters?: {
      search?: string
      role?: string
      status?: string
      assignedWard?: string
    }
  ): Promise<UsersResponse> => {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
    })

    if (filters?.search) params.append('search', filters.search)
    if (filters?.role) params.append('role', filters.role)
    if (filters?.status) params.append('status', filters.status)
    if (filters?.assignedWard) params.append('assignedWard', filters.assignedWard)

    const response = await api.get<UsersResponse>(`/users?${params}`)
    return response.data
  },

  getUser: async (staffId: string): Promise<{ success: boolean; data: UserRecord }> => {
    const response = await api.get(`/users/${staffId}`)
    return response.data
  },

  createUser: async (user: CreateUserRequest): Promise<{ success: boolean; user: UserRecord }> => {
    const response = await api.post('/users/register', user)
    return response.data
  },

  updateUser: async (staffId: string, user: Partial<UserRecord>): Promise<{ success: boolean; data: UserRecord }> => {
    const response = await api.put(`/users/${staffId}`, user)
    return response.data
  },

  deleteUser: async (staffId: string): Promise<{ success: boolean }> => {
    const response = await api.delete(`/users/${staffId}`)
    return response.data
  },

  changePassword: async (staffId: string, currentPassword: string, newPassword: string): Promise<{ success: boolean; message: string }> => {
    const response = await api.put(`/users/${staffId}/change-password`, { currentPassword, newPassword })
    return response.data
  },
}
