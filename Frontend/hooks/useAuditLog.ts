import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { auditLogService } from '@/services/auditLog.service'
import type { CreateAuditLogRequest } from '@/services/auditLog.service'

export function useFetchAuditLogs(page = 1, limit = 10, filters?: any, enabled: boolean = true) {
  return useQuery({
    queryKey: ['audit-logs', page, limit, filters],
    queryFn: () => auditLogService.getLogs(page, limit, filters),
    enabled,
  })
}

export function useFetchAuditLog(id: string) {
  return useQuery({
    queryKey: ['audit-log', id],
    queryFn: () => auditLogService.getLog(id),
    enabled: !!id,
  })
}

export function useFetchAuditLogsByModule(module: string, page = 1, limit = 10) {
  return useQuery({
    queryKey: ['audit-logs-module', module, page, limit],
    queryFn: () => auditLogService.getLogsByModule(module, page, limit),
    enabled: !!module,
  })
}

export function useFetchAuditLogsByUser(userId: string, page = 1, limit = 10) {
  return useQuery({
    queryKey: ['audit-logs-user', userId, page, limit],
    queryFn: () => auditLogService.getLogsByUser(userId, page, limit),
    enabled: !!userId,
  })
}

export function useCreateAuditLog() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (log: CreateAuditLogRequest) => auditLogService.createLog(log),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['audit-logs'] })
    },
  })
}

export function useExportAuditLogs() {
  return useMutation({
    mutationFn: (filters?: any) => auditLogService.exportLogs(filters),
  })
}
