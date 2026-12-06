import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { labRequestService, type CreateLabRequestRequest, type LabRequest } from '@/services/labRequest.service'
import { useAuth } from '@/hooks/useAuth'

interface UseLabRequestsOptions {
  page?: number
  limit?: number
  search?: string
  status?: string
  priority?: string
  assignedTo?: string
  enabled?: boolean
}

export function useLabRequests(options: UseLabRequestsOptions = {}) {
  const { user } = useAuth()
  const {
    page = 1,
    limit = 10,
    search,
    status,
    priority,
    assignedTo,
    enabled = true,
  } = options

  return useQuery({
    queryKey: ['lab-requests', user?.staffId || 'none', { page, limit, search, status, priority, assignedTo }],
    queryFn: () =>
      labRequestService.getLabRequests(page, limit, {
        search,
        status,
        priority,
        assignedTo,
      }),
    enabled,
  })
}

export function useCreateLabRequest() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (request: CreateLabRequestRequest) => labRequestService.createLabRequest(request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lab-requests'] })
    },
  })
}

export function useUpdateLabRequest() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, request }: { id: string; request: Partial<LabRequest> }) =>
      labRequestService.updateLabRequest(id, request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lab-requests'] })
    },
  })
}

export function useDeleteLabRequest() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => labRequestService.deleteLabRequest(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lab-requests'] })
    },
  })
}
