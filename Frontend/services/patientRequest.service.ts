import api from '@/lib/axios'

// Aligned with backend PatientRequest schema
export interface PatientRequest {
  _id: string
  patientName: string
  roomNumber: string
  ward: string
  requestType: 'cleaning' | 'food_water' | 'medicine' | 'wheelchair' | 'nurse_assistance' | 'emergency' | 'other'
  description?: string
  requestedBy: 'patient' | 'doctor' | 'nurse' | 'family' | 'staff'
  priority: 'normal' | 'medium' | 'emergency'
  status: 'pending' | 'assigned' | 'in-progress' | 'completed' | 'cancelled'
  assignedTo?: {
    name: string
    staffId: string
    role: string
  }
  assignedAt?: string
  completedAt?: string
  createdAt: string
  updatedAt: string
}

export interface PatientRequestsResponse {
  success: boolean
  count: number
  totalRequests: number
  currentPage: number
  totalPages: number
  limit: number
  data: PatientRequest[]
}

export interface CreatePatientRequestRequest {
  patientName: string
  patientId?: string
  roomNumber: string
  ward: string
  requestType: 'cleaning' | 'food_water' | 'medicine' | 'wheelchair' | 'nurse_assistance' | 'emergency' | 'other'
  description?: string
  requestedBy: 'patient' | 'doctor' | 'nurse' | 'family' | 'staff'
  priority: 'normal' | 'medium' | 'emergency'
}

export const patientRequestService = {
  getPatientRequests: async (
    page = 1,
    limit = 10,
    filters?: {
      search?: string
      status?: string
      priority?: string
      requestType?: string
      assignedTo?: string
      roomNumber?: string
    }
  ): Promise<PatientRequestsResponse> => {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
    })

    if (filters?.search) params.append('search', filters.search)
    if (filters?.status) params.append('status', filters.status)
    if (filters?.priority) params.append('priority', filters.priority)
    if (filters?.requestType) params.append('requestType', filters.requestType)
    if (filters?.assignedTo) params.append('assignedTo', filters.assignedTo)
    if (filters?.roomNumber) params.append('roomNumber', filters.roomNumber)

    const response = await api.get<PatientRequestsResponse>(`/patient-requests?${params}`)
    return response.data
  },

  getPatientRequest: async (id: string): Promise<{ success: boolean; data: PatientRequest }> => {
    const response = await api.get(`/patient-requests/${id}`)
    return response.data
  },

  createPatientRequest: async (request: CreatePatientRequestRequest): Promise<{ success: boolean; data: PatientRequest }> => {
    const response = await api.post('/patient-requests', request)
    return response.data
  },

  updatePatientRequest: async (id: string, request: Partial<PatientRequest>): Promise<{ success: boolean; data: PatientRequest }> => {
    const response = await api.put(`/patient-requests/${id}`, request)
    return response.data
  },

  assignPatientRequest: async (id: string, assignedTo: { name: string; staffId: string; role: string }): Promise<{ success: boolean; data: PatientRequest }> => {
    const response = await api.put(`/patient-requests/${id}/assign`, { assignedTo })
    return response.data
  },

  completePatientRequest: async (id: string): Promise<{ success: boolean; data: PatientRequest }> => {
    const response = await api.put(`/patient-requests/${id}/complete`, {})
    return response.data
  },

  deletePatientRequest: async (id: string): Promise<{ success: boolean }> => {
    const response = await api.delete(`/patient-requests/${id}`)
    return response.data
  },
}
