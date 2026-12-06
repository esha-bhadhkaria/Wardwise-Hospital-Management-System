import api from '@/lib/axios'

export interface Task {
  _id: string
  taskTitle: string
  description: string
  taskType?: string
  assignedTo: {
    name: string
    staffId: string
    role: string
  }
  assignedBy: {
    name: string
    staffId: string
    role: string
  }
  priority: 'normal' | 'medium' | 'emergency'
  status: 'pending' | 'in-progress' | 'completed' | 'cancelled'
  ward: string
  roomNumber?: string
  patientName?: string
  deadline?: string
  createdAt: string
  updatedAt: string
}

export interface TasksResponse {
  success: boolean
  count: number
  totalTasks: number
  currentPage: number
  totalPages: number
  limit: number
  data: Task[]
}

export interface CreateTaskRequest {
  taskTitle: string
  description: string
  taskType?: string
  assignedTo: {
    name: string
    staffId: string
    role: string
  }
  assignedBy: {
    name: string
    staffId: string
    role: string
  }
  priority: 'normal' | 'medium' | 'emergency'
  status: 'pending' | 'in-progress' | 'completed' | 'cancelled'
  ward: string
  roomNumber?: string
  patientName?: string
  patientId?: string
  deadline?: string
}

export const taskService = {
  getTasks: async (
    page = 1,
    limit = 10,
    filters?: {
      status?: string
      priority?: string
      search?: string
      staffId?: string
      assignedTo?: string
      roomNumber?: string
      sort?: string
    }
  ): Promise<TasksResponse> => {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
    })

    if (filters?.status) params.append('status', filters.status)
    if (filters?.priority) params.append('priority', filters.priority)
    if (filters?.search) params.append('search', filters.search)
    if (filters?.staffId) params.append('staffId', filters.staffId)
    if (filters?.assignedTo) params.append('assignedTo', filters.assignedTo)
    if (filters?.roomNumber) params.append('roomNumber', filters.roomNumber)
    if (filters?.sort) params.append('sort', filters.sort)

    const response = await api.get<TasksResponse>(`/tasks?${params}`)
    return response.data
  },

  getTask: async (id: string): Promise<{ success: boolean; data: Task }> => {
    const response = await api.get(`/tasks/${id}`)
    return response.data
  },

  createTask: async (task: CreateTaskRequest): Promise<{ success: boolean; data: Task }> => {
    const response = await api.post('/tasks', task)
    return response.data
  },

  updateTask: async (id: string, task: Partial<Task>): Promise<{ success: boolean; data: Task }> => {
    const response = await api.put(`/tasks/${id}`, task)
    return response.data
  },

  deleteTask: async (id: string): Promise<{ success: boolean }> => {
    const response = await api.delete(`/tasks/${id}`)
    return response.data
  },
}
