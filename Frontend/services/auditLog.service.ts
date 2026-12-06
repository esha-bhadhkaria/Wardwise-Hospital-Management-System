import api from '@/lib/axios'

export interface AuditLog {
  _id: string
  user: {
    name: string
    email: string
    userId: string
    role: string
  }
  action: string
  module: string
  entityId?: string
  entityType?: string
  changes?: {
    before: Record<string, any>
    after: Record<string, any>
  }
  ipAddress?: string
  userAgent?: string
  status: 'success' | 'failure'
  errorMessage?: string
  timestamp: string
  createdAt: string
}

export interface AuditLogResponse {
  success: boolean
  count: number
  totalLogs: number
  currentPage: number
  totalPages: number
  limit: number
  data: AuditLog[]
}

export interface CreateAuditLogRequest {
  user: {
    name: string
    email: string
    userId: string
    role: string
  }
  action: string
  module: string
  entityId?: string
  entityType?: string
  changes?: {
    before: Record<string, any>
    after: Record<string, any>
  }
  status: 'success' | 'failure'
  errorMessage?: string
}

export const auditLogService = {
  getLogs: async (
    page = 1,
    limit = 10,
    filters?: {
      search?: string
      module?: string
      action?: string
      status?: string
      dateFrom?: string
      dateTo?: string
    }
  ): Promise<AuditLogResponse> => {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
    })

    if (filters?.search) params.append('search', filters.search)
    if (filters?.module) params.append('module', filters.module)
    if (filters?.action) params.append('action', filters.action)
    if (filters?.status) params.append('status', filters.status)
    if (filters?.dateFrom) params.append('dateFrom', filters.dateFrom)
    if (filters?.dateTo) params.append('dateTo', filters.dateTo)

    const response = await api.get<AuditLogResponse>(`/audit-logs?${params}`)
    return response.data
  },

  getLog: async (id: string): Promise<{ success: boolean; data: AuditLog }> => {
    const response = await api.get(`/audit-logs/${id}`)
    return response.data
  },

  createLog: async (log: CreateAuditLogRequest): Promise<{ success: boolean; data: AuditLog }> => {
    const response = await api.post('/audit-logs', log)
    return response.data
  },

  getLogsByModule: async (module: string, page = 1, limit = 10): Promise<AuditLogResponse> => {
    const response = await api.get<AuditLogResponse>(`/audit-logs/module/${module}`, {
      params: { page, limit },
    })
    return response.data
  },

  getLogsByUser: async (userId: string, page = 1, limit = 10): Promise<AuditLogResponse> => {
    const response = await api.get<AuditLogResponse>(`/audit-logs/user/${userId}`, {
      params: { page, limit },
    })
    return response.data
  },

  exportLogs: async (filters?: {
    dateFrom?: string
    dateTo?: string
    module?: string
    status?: string
    search?: string
    action?: string
  }): Promise<Blob> => {
    const response = await api.get('/audit-logs/export', {
      params: filters,
      responseType: 'blob',
    })
    return response.data
  },
}
