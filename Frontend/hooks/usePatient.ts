import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { patientService, type CreatePatientRequest, type Patient } from '@/services/patient.service'

interface UsePatientsOptions {
  page?: number
  limit?: number
  search?: string
  admissionStatus?: string
  roomNumber?: string
  enabled?: boolean
}

export function usePatients(options: UsePatientsOptions = {}) {
  const {
    page = 1,
    limit = 10,
    search,
    admissionStatus,
    roomNumber,
    enabled = true,
  } = options

  return useQuery({
    queryKey: ['patients', { page, limit, search, admissionStatus, roomNumber }],
    queryFn: () =>
      patientService.getPatients(page, limit, {
        search,
        admissionStatus,
        roomNumber,
      }),
    enabled,
  })
}

export function useCreatePatient() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (patient: CreatePatientRequest) => patientService.createPatient(patient),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['patients'] })
    },
  })
}

export function useUpdatePatient() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, patient }: { id: string; patient: Partial<Patient> }) =>
      patientService.updatePatient(id, patient),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['patients'] })
    },
  })
}

export function useDeletePatient() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => patientService.deletePatient(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['patients'] })
    },
  })
}

export function useFetchPatients() {
  return {
    fetchAsync: async () => {
      try {
        const response = await patientService.getPatients(1, 1000)
        return response.data || []
      } catch (error) {
        console.error('[v0] Error fetching patients:', error)
        return []
      }
    },
  }
}
