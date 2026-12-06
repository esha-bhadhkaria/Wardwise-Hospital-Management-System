import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { maintenanceService } from '@/services/maintenance.service'
import type { MaintenanceTicket, CreateMaintenanceRequest } from '@/services/maintenance.service'
import { useAuth } from '@/hooks/useAuth'

export function useFetchMaintenanceTickets(page = 1, limit = 10, filters?: any) {
  const { user } = useAuth()
  return useQuery({
    queryKey: ['maintenance-tickets', user?.staffId || 'none', page, limit, filters],
    queryFn: () => maintenanceService.getTickets(page, limit, filters),
  })
}

export function useFetchMaintenanceTicket(id: string) {
  return useQuery({
    queryKey: ['maintenance-ticket', id],
    queryFn: () => maintenanceService.getTicket(id),
    enabled: !!id,
  })
}

export function useCreateMaintenanceTicket() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (ticket: CreateMaintenanceRequest) => maintenanceService.createTicket(ticket),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['maintenance-tickets'] })
    },
  })
}

export function useUpdateMaintenanceTicket() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, ticket }: { id: string; ticket: Partial<MaintenanceTicket> }) =>
      maintenanceService.updateTicket(id, ticket),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['maintenance-tickets'] })
    },
  })
}

export function useDeleteMaintenanceTicket() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => maintenanceService.deleteTicket(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['maintenance-tickets'] })
    },
  })
}

export function useAssignMaintenanceTicket() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, assignedTo }: { id: string; assignedTo: { name: string; staffId: string; role: string } }) =>
      maintenanceService.assignTicket(id, assignedTo),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['maintenance-tickets'] })
    },
  })
}

export function useUpdateMaintenanceStatus() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      id,
      status,
    }: {
      id: string
      status: 'open' | 'assigned' | 'in_progress' | 'resolved' | 'closed'
    }) => maintenanceService.updateStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['maintenance-tickets'] })
    },
  })
}
