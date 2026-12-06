import api from '@/lib/axios'

export interface AssignmentRecord {
  roomNumber: string
  patientId?: string
  patientName?: string
  quantityAssigned: number
  quantityReturned?: number
  assignedBy: {
    staffId: string
    name: string
    role: string
  }
  assignedAt: string
  returnedAt?: string
  remarks?: string
}

export interface InventoryItem {
  _id: string
  itemName: string
  category: 'medicine' | 'equipment' | 'consumable' | 'oxygen' | 'lab_supply' | 'furniture' | 'food' | 'maintenance'
  quantity: number
  assignedQuantity: number
  unit: string
  minimumStock?: number
  supplier?: string
  expiryDate?: string
  location?: string
  damagedQuantity?: number
  expiredQuantity?: number
  status: 'available' | 'assigned' | 'out_of_stock' | 'damaged'
  assignedTo?: {
    roomNumber?: string
    patientId?: string
    patientName?: string
  }
  assignmentHistory?: AssignmentRecord[]
  createdAt: string
  updatedAt: string
}

export interface InventoryResponse {
  success: boolean
  count: number
  totalItems: number
  currentPage: number
  totalPages: number
  limit: number
  data: InventoryItem[]
}

export interface CreateInventoryRequest {
  itemName: string
  category: string
  quantity: number
  unit: string
  minimumStock?: number
  supplier?: string
  expiryDate?: string
  location?: string
}

export const inventoryService = {
  getItems: async (
    page = 1,
    limit = 10,
    filters?: {
      search?: string
      category?: string
      status?: string
    }
  ): Promise<InventoryResponse> => {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
    })

    if (filters?.search) params.append('search', filters.search)
    if (filters?.category) params.append('category', filters.category)
    if (filters?.status) params.append('status', filters.status)

    const response = await api.get<InventoryResponse>(`/inventory?${params}`)
    return response.data
  },

  getItem: async (id: string): Promise<{ success: boolean; data: InventoryItem }> => {
    const response = await api.get(`/inventory/${id}`)
    return response.data
  },

  createItem: async (item: CreateInventoryRequest): Promise<{ success: boolean; data: InventoryItem }> => {
    const response = await api.post('/inventory', item)
    return response.data
  },

  updateItem: async (id: string, item: Partial<InventoryItem>): Promise<{ success: boolean; data: InventoryItem }> => {
    const response = await api.put(`/inventory/${id}`, item)
    return response.data
  },

  deleteItem: async (id: string): Promise<{ success: boolean }> => {
    const response = await api.delete(`/inventory/${id}`)
    return response.data
  },

  assignItem: async (
    id: string,
    data: {
      roomNumber: string
      patientId?: string
      patientName?: string
      quantityAssigned: number
      assignedBy: { staffId: string; name: string; role: string }
      remarks?: string
    }
  ): Promise<{ success: boolean; data: InventoryItem }> => {
    const response = await api.put(`/inventory/${id}/assign`, data)
    return response.data
  },

  returnItem: async (
    id: string,
    data: {
      quantityReturned: number
    }
  ): Promise<{ success: boolean; data: InventoryItem }> => {
    const response = await api.put(`/inventory/${id}/return`, data)
    return response.data
  },

  markDamaged: async (id: string, quantity: number): Promise<{ success: boolean; data: InventoryItem }> => {
    const response = await api.put(`/inventory/${id}/damage`, { quantity })
    return response.data
  },
}
