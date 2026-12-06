import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { roomService, type CreateRoomRequest, type RoomRecord } from '@/services/room.service'

interface UseRoomsOptions {
  page?: number
  limit?: number
  search?: string
  ward?: string
  roomType?: string
  occupancyStatus?: string
  floor?: number
  enabled?: boolean
}

export function useRooms(options: UseRoomsOptions = {}) {
  const {
    page = 1,
    limit = 10,
    search,
    ward,
    roomType,
    occupancyStatus,
    floor,
    enabled = true,
  } = options

  return useQuery({
    queryKey: ['rooms', { page, limit, search, ward, roomType, occupancyStatus, floor }],
    queryFn: () =>
      roomService.getRooms(page, limit, {
        search,
        ward,
        roomType,
        occupancyStatus,
        floor,
      }),
    enabled,
  })
}

export function useCreateRoom() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (room: CreateRoomRequest) => roomService.createRoom(room),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rooms'] })
    },
  })
}

export function useUpdateRoom() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, room }: { id: string; room: Partial<RoomRecord> }) =>
      roomService.updateRoom(id, room),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rooms'] })
    },
  })
}

export function useDeleteRoom() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => roomService.deleteRoom(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rooms'] })
    },
  })
}
