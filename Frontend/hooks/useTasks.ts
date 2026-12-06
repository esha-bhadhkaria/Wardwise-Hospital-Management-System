import { useQuery } from '@tanstack/react-query'
import { taskService } from '@/services/task.service'
import { useAuth } from '@/hooks/useAuth'

interface UseTasksOptions {
  page?: number
  limit?: number
  status?: string
  priority?: string
  search?: string
  staffId?: string
  assignedTo?: string
  roomNumber?: string
  sort?: string
  enabled?: boolean
}

export function useTasks(options: UseTasksOptions = {}) {
  const { user } = useAuth()
  const {
    page = 1,
    limit = 10,
    status,
    priority,
    search,
    staffId,
    assignedTo,
    roomNumber,
    sort,
    enabled = true,
  } = options

  return useQuery({
    queryKey: ['tasks', user?.staffId || 'none', { page, limit, status, priority, search, staffId, assignedTo, roomNumber, sort }],
    queryFn: () =>
      taskService.getTasks(page, limit, {
        status,
        priority,
        search,
        staffId,
        assignedTo,
        roomNumber,
        sort,
      }),
    enabled,
  })
}
