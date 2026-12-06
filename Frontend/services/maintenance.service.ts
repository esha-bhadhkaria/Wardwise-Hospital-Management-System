import api from '@/lib/axios'

export interface MaintenanceTicket {
  _id: string
  ticketId: string
  roomNumber: string
  ward?: string
  issueType: string
  description: string
  priority: 'low' | 'medium' | 'high' | 'critical'
  status: 'open' | 'assigned' | 'in_progress' | 'resolved' | 'closed'
  reportedBy: {
    name: string
    role?: string
    staffId: string
  }
  assignedTo?: {
    name: string
    role?: string
    staffId: string
  }
  timestamps?: {
    createdAt?: string
    startedAt?: string
    resolvedAt?: string
  }
  createdAt: string
  updatedAt: string
}

export interface MaintenanceResponse {
  success: boolean
  count: number
  totalTickets: number
  currentPage: number
  totalPages: number
  limit: number
  data: MaintenanceTicket[]
}

export interface CreateMaintenanceRequest {
  ticketId: string
  roomNumber: string
  ward?: string
  issueType: string
  description: string
  priority: 'low' | 'medium' | 'high' | 'critical'
  reportedBy: {
    name: string
    role: string
    staffId: string
  }
}

export const maintenanceService = {
  getTickets: async (
    page = 1,
    limit = 10,
    filters?: {
      search?: string
      priority?: string
      status?: string
    }
  ): Promise<MaintenanceResponse> => {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
    })

    if (filters?.search) params.append('search', filters.search)
    if (filters?.priority) params.append('priority', filters.priority)
    
    // Map status if frontend query is in-progress but backend expects in_progress
    let statusQuery = filters?.status
    if (statusQuery === 'in-progress') {
      statusQuery = 'in_progress'
    }
    if (statusQuery) params.append('status', statusQuery)

    const response = await api.get<MaintenanceResponse>(`/maintenance-tickets?${params}`)
    return response.data
  },

  getTicket: async (id: string): Promise<{ success: boolean; data: MaintenanceTicket }> => {
    const response = await api.get(`/maintenance-tickets/${id}`)
    return response.data
  },

  createTicket: async (ticket: CreateMaintenanceRequest): Promise<{ success: boolean; data: MaintenanceTicket }> => {
    const response = await api.post('/maintenance-tickets', ticket)
    return response.data
  },

  updateTicket: async (
    id: string,
    ticket: Partial<MaintenanceTicket>
  ): Promise<{ success: boolean; data: MaintenanceTicket }> => {
    const response = await api.put(`/maintenance-tickets/${id}`, ticket)
    return response.data
  },

  deleteTicket: async (id: string): Promise<{ success: boolean }> => {
    const response = await api.delete(`/maintenance-tickets/${id}`)
    return response.data
  },

  assignTicket: async (
    id: string,
    assignedTo: { name: string; staffId: string; role: string }
  ): Promise<{ success: boolean; data: MaintenanceTicket }> => {
    const response = await api.put(`/maintenance-tickets/${id}/assign`, { assignedTo })
    return response.data
  },

  updateStatus: async (
    id: string,
    status: 'open' | 'assigned' | 'in_progress' | 'resolved' | 'closed'
  ): Promise<{ success: boolean; data: MaintenanceTicket }> => {
    const response = await api.put(`/maintenance-tickets/${id}/status`, { status })
    return response.data
  },
}
