import api from '@/lib/axios'

export interface RoomRecord {
  _id: string
  roomNumber: string
  ward: string
  floor: number
  roomType: 'ICU' | 'General' | 'Private' | 'Semi-Private' | 'Emergency'
  bedCount: number
  occupancyStatus: 'available' | 'occupied' | 'maintenance'
  currentPatient?: {
    patientId: string
    name: string
    admittedAt: string
  }
  currentPatients?: {
    _id?: string
    patientId: string
    name: string
    bedNumber: string
    admittedAt: string
  }[]
  availableBeds?: number
  devices: {
    patientTerminal: boolean
    smartMonitor: boolean
  }
  createdAt: string
  updatedAt: string
}

export interface RoomsResponse {
  success: boolean
  count: number
  totalRooms: number
  currentPage: number
  totalPages: number
  limit: number
  data: RoomRecord[]
}

export interface CreateRoomRequest {
  roomNumber: string
  ward: string
  floor: number
  roomType: 'ICU' | 'General' | 'Private' | 'Semi-Private' | 'Emergency'
  bedCount: number
  occupancyStatus?: 'available' | 'occupied' | 'maintenance'
  devices?: {
    patientTerminal?: boolean
    smartMonitor?: boolean
  }
  username?: string
  password?: string
}

export const roomService = {
  getRooms: async (
    page = 1,
    limit = 10,
    filters?: {
      search?: string
      ward?: string
      roomType?: string
      occupancyStatus?: string
      floor?: number
    }
  ): Promise<RoomsResponse> => {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
    })

    if (filters?.search) params.append('search', filters.search)
    if (filters?.ward) params.append('ward', filters.ward)
    if (filters?.roomType) params.append('roomType', filters.roomType)
    if (filters?.occupancyStatus) params.append('occupancyStatus', filters.occupancyStatus)
    if (filters?.floor !== undefined) params.append('floor', filters.floor.toString())

    const response = await api.get<RoomsResponse>(`/rooms?${params}`)
    return response.data
  },

  getRoom: async (id: string): Promise<{ success: boolean; data: RoomRecord }> => {
    const response = await api.get(`/rooms/${id}`)
    return response.data
  },

  createRoom: async (room: CreateRoomRequest): Promise<{ success: boolean; data: RoomRecord }> => {
    const response = await api.post('/rooms', room)
    return response.data
  },

  updateRoom: async (id: string, room: Partial<RoomRecord>): Promise<{ success: boolean; data: RoomRecord }> => {
    const response = await api.put(`/rooms/${id}`, room)
    return response.data
  },

  deleteRoom: async (id: string): Promise<{ success: boolean }> => {
    const response = await api.delete(`/rooms/${id}`)
    return response.data
  },
}
