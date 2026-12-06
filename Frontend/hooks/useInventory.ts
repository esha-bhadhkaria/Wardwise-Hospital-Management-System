import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { inventoryService } from '@/services/inventory.service'
import type { InventoryItem, CreateInventoryRequest } from '@/services/inventory.service'

export function useFetchInventoryItems(page = 1, limit = 10, filters?: any, enabled = true) {
  return useQuery({
    queryKey: ['inventory-items', page, limit, filters],
    queryFn: () => inventoryService.getItems(page, limit, filters),
    enabled,
  })
}

export function useFetchInventoryItem(id: string) {
  return useQuery({
    queryKey: ['inventory-item', id],
    queryFn: () => inventoryService.getItem(id),
    enabled: !!id,
  })
}

export function useCreateInventoryItem() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (item: CreateInventoryRequest) => inventoryService.createItem(item),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventory-items'] })
    },
  })
}

export function useUpdateInventoryItem() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, item }: { id: string; item: Partial<InventoryItem> }) =>
      inventoryService.updateItem(id, item),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventory-items'] })
    },
  })
}

export function useDeleteInventoryItem() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => inventoryService.deleteItem(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventory-items'] })
    },
  })
}

export function useAssignInventoryItem() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string
      data: {
        roomNumber: string
        patientId?: string
        patientName?: string
        quantityAssigned: number
        assignedBy: { staffId: string; name: string; role: string }
        remarks?: string
      }
    }) => inventoryService.assignItem(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventory-items'] })
    },
  })
}

export function useReturnInventoryItem() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: { quantityReturned: number } }) =>
      inventoryService.returnItem(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventory-items'] })
    },
  })
}

export function useMarkInventoryDamaged() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, quantity }: { id: string; quantity: number }) =>
      inventoryService.markDamaged(id, quantity),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventory-items'] })
    },
  })
}
