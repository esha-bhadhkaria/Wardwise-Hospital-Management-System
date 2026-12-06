import api from '@/lib/axios'

// Aligned with backend LabRequest schema
export type TestType = 'blood_test' | 'urine_test' | 'xray' | 'ct_scan' | 'mri' | 'ecg' | 'covid_test' | 'other'

export interface LabRequest {
  _id: string
  patientId: string
  patientName: string
  roomNumber: string
  ward: string
  requestedBy: {
    doctorId?: string
    name?: string
  }
  testType: TestType
  description?: string
  priority: 'normal' | 'medium' | 'emergency'
  status: 'pending' | 'sample_collected' | 'in-progress' | 'completed' | 'cancelled'
  assignedLabTechnician?: {
    name: string
    staffId: string
  }
  reportResult?: string
  createdAt: string
  updatedAt: string
}

export interface LabRequestsResponse {
  success: boolean
  count: number
  totalRequests: number
  currentPage: number
  totalPages: number
  limit: number
  data: LabRequest[]
}

export interface CreateLabRequestRequest {
  patientId: string
  patientName: string
  roomNumber: string
  ward: string
  requestedBy: {
    doctorId?: string
    name?: string
  }
  testType: TestType
  description?: string
  priority: 'normal' | 'medium' | 'emergency'
}

// Maps display labels to backend enum values
export const testTypeDisplayMap: Record<TestType, string> = {
  blood_test: 'Blood Test',
  urine_test: 'Urine Test',
  xray: 'X-Ray',
  ct_scan: 'CT Scan',
  mri: 'MRI',
  ecg: 'ECG',
  covid_test: 'COVID Test',
  other: 'Other',
}

export const labRequestService = {
  getLabRequests: async (
    page = 1,
    limit = 10,
    filters?: {
      search?: string
      status?: string
      priority?: string
      testType?: string
      assignedTo?: string
    }
  ): Promise<LabRequestsResponse> => {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
    })

    if (filters?.search) params.append('search', filters.search)
    if (filters?.status) params.append('status', filters.status)
    if (filters?.priority) params.append('priority', filters.priority)
    if (filters?.testType) params.append('testType', filters.testType)
    if (filters?.assignedTo) params.append('assignedTo', filters.assignedTo)

    const response = await api.get<LabRequestsResponse>(`/lab-requests?${params}`)
    return response.data
  },

  getLabRequest: async (id: string): Promise<{ success: boolean; data: LabRequest }> => {
    const response = await api.get(`/lab-requests/${id}`)
    return response.data
  },

  createLabRequest: async (request: CreateLabRequestRequest): Promise<{ success: boolean; data: LabRequest }> => {
    const response = await api.post('/lab-requests', request)
    return response.data
  },

  updateLabRequest: async (id: string, request: Partial<LabRequest>): Promise<{ success: boolean; data: LabRequest }> => {
    const response = await api.put(`/lab-requests/${id}`, request)
    return response.data
  },

  deleteLabRequest: async (id: string): Promise<{ success: boolean }> => {
    const response = await api.delete(`/lab-requests/${id}`)
    return response.data
  },
}
