import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { userService, type CreateUserRequest, type UserRecord } from '@/services/user.service'

interface UseUsersOptions {
  page?: number
  limit?: number
  search?: string
  role?: string
  status?: string
  assignedWard?: string
  enabled?: boolean
}

export function useUsers(options: UseUsersOptions = {}) {
  const {
    page = 1,
    limit = 10,
    search,
    role,
    status,
    assignedWard,
    enabled = true,
  } = options

  return useQuery({
    queryKey: ['users', { page, limit, search, role, status, assignedWard }],
    queryFn: () =>
      userService.getUsers(page, limit, {
        search,
        role,
        status,
        assignedWard,
      }),
    enabled,
  })
}

export function useCreateUser() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (user: CreateUserRequest) => userService.createUser(user),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
    },
  })
}

export function useUpdateUser() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ staffId, user }: { staffId: string; user: Partial<UserRecord> }) =>
      userService.updateUser(staffId, user),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
    },
  })
}

export function useDeleteUser() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (staffId: string) => userService.deleteUser(staffId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
    },
  })
}

export function useChangePassword() {
  return useMutation({
    mutationFn: ({ staffId, currentPassword, newPassword }: { staffId: string; currentPassword: string; newPassword: string }) =>
      userService.changePassword(staffId, currentPassword, newPassword),
  })
}
