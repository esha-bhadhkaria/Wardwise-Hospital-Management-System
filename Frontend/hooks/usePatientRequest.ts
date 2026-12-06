import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { patientRequestService, type CreatePatientRequestRequest, type PatientRequest } from '@/services/patientRequest.service'
import { useAuth } from '@/hooks/useAuth'

interface UsePatientRequestsOptions {
  page?: number
  limit?: number
  search?: string
  status?: string
  priority?: string
  requestType?: string
  assignedTo?: string
  roomNumber?: string
  enabled?: boolean
}

export function usePatientRequests(options: UsePatientRequestsOptions = {}) {
  const { user } = useAuth()
  const {
    page = 1,
    limit = 10,
    search,
    status,
    priority,
    requestType,
    assignedTo,
    roomNumber,
    enabled = true,
  } = options

  return useQuery({
    queryKey: ['patient-requests', user?.staffId || 'none', { page, limit, search, status, priority, requestType, assignedTo, roomNumber }],
    queryFn: () =>
      patientRequestService.getPatientRequests(page, limit, {
        search,
        status,
        priority,
        requestType,
        assignedTo,
        roomNumber,
      }),
    enabled,
  })
}

export function useCreatePatientRequest() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (request: CreatePatientRequestRequest) => patientRequestService.createPatientRequest(request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['patient-requests'] })
    },
  })
}

export function useUpdatePatientRequest() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, request }: { id: string; request: Partial<PatientRequest> }) =>
      patientRequestService.updatePatientRequest(id, request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['patient-requests'] })
    },
  })
}

export function useAssignPatientRequest() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, assignedTo }: { id: string; assignedTo: { name: string; staffId: string; role: string } }) =>
      patientRequestService.assignPatientRequest(id, assignedTo),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['patient-requests'] })
    },
  })
}

export function useCompletePatientRequest() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => patientRequestService.completePatientRequest(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['patient-requests'] })
    },
  })
}

export function useDeletePatientRequest() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => patientRequestService.deletePatientRequest(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['patient-requests'] })
    },
  })
}
