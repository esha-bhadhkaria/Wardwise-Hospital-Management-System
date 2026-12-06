import api from '@/lib/axios'

export interface Patient {
  _id: string
  patientId: string
  name: string
  age: number
  gender: 'male' | 'female' | 'other'
  bloodGroup: string
  roomNumber: string
  ward?: string
  bedNumber?: string
  assignedDoctor: {
    name: string
    staffId: string
    doctorId?: string
  }
  admissionStatus: 'admitted' | 'discharged' | 'pending' | 'reserved'
  phone?: string
  contactNumber?: string
  emergencyContact?: string | {
    name?: string
    relation?: string
    phone?: string
  }
  medicalHistory?: string
  medicalInfo?: {
    condition?: string
    allergies?: string[]
    diabetes?: boolean
    hypertension?: boolean
  }
  currentMedications?: string[]
  allergies?: string[]
  createdAt: string
  updatedAt: string
}

export interface PatientsResponse {
  success: boolean
  count: number
  totalPatients: number
  currentPage: number
  totalPages: number
  limit: number
  data: Patient[]
}

export interface CreatePatientRequest {
  patientId: string
  name: string
  age: number
  gender: 'male' | 'female' | 'other'
  bloodGroup: string
  roomNumber: string
  ward?: string
  assignedDoctor: {
    name: string
    staffId: string
  }
  admissionStatus: 'admitted' | 'discharged' | 'pending' | 'reserved'
  contactNumber?: string
  emergencyContact?: string
  medicalHistory?: string
  currentMedications?: string[]
  allergies?: string[]
}

export const patientService = {
  getPatients: async (
    page = 1,
    limit = 10,
    filters?: {
      search?: string
      admissionStatus?: string
      roomNumber?: string
    }
  ): Promise<PatientsResponse> => {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
    })

    if (filters?.search) params.append('search', filters.search)
    if (filters?.admissionStatus) params.append('admissionStatus', filters.admissionStatus)
    if (filters?.roomNumber) params.append('roomNumber', filters.roomNumber)

    const response = await api.get<PatientsResponse>(`/patients?${params}`)
    return response.data
  },

  getPatient: async (id: string): Promise<{ success: boolean; data: Patient }> => {
    const response = await api.get(`/patients/${id}`)
    return response.data
  },

  createPatient: async (patient: CreatePatientRequest): Promise<{ success: boolean; data: Patient }> => {
    const response = await api.post('/patients', patient)
    return response.data
  },

  updatePatient: async (id: string, patient: Partial<Patient>): Promise<{ success: boolean; data: Patient }> => {
    const response = await api.put(`/patients/${id}`, patient)
    return response.data
  },

  deletePatient: async (id: string): Promise<{ success: boolean }> => {
    const response = await api.delete(`/patients/${id}`)
    return response.data
  },

  lookupPatient: async (patientId: string): Promise<{ success: boolean; data: { patientId: string; name: string; roomNumber: string; ward: string; age: number; gender: string } }> => {
    const response = await api.get(`/patients/lookup/${patientId}`)
    return response.data
  },
}
