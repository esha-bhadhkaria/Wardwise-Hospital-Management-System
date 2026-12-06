'use client'

import React, { createContext, useContext, useEffect, useState } from 'react'
import { io, Socket } from 'socket.io-client'
import { useQueryClient } from '@tanstack/react-query'
import { authService } from '@/services/auth.service'
import { usePathname } from 'next/navigation'

interface OnlineUser {
  staffId: string
  role: string
}

interface SocketContextType {
  socket: Socket | null
  isConnected: boolean
  onlineUsers: OnlineUser[]
}

const SocketContext = createContext<SocketContextType>({
  socket: null,
  isConnected: false,
  onlineUsers: [],
})

export const useSocket = () => useContext(SocketContext)

export function SocketProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient()
  const pathname = usePathname()
  const [socket, setSocket] = useState<Socket | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const [onlineUsers, setOnlineUsers] = useState<OnlineUser[]>([])

  useEffect(() => {
    // Check if token exists
    const token = authService.getToken()
    const user = authService.getUser()

    if (!token || !user) {
      // Not logged in, clean up socket if exists
      if (socket) {
        socket.disconnect()
        setSocket(null)
        setIsConnected(false)
      }
      return
    }

    const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_API_BASE_URL || ''
    if (!apiBaseUrl) {
      console.error('[Socket] NEXT_PUBLIC_API_URL environment variable is not defined!')
      return
    }
    const socketUrl = apiBaseUrl.replace(/\/api\/?$/, '').replace(':3000', ':5000')

    console.log('[Socket] Connecting to:', socketUrl)
    const newSocket = io(socketUrl, {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
    })

    newSocket.on('connect', () => {
      console.log('[Socket] Connected. ID:', newSocket.id)
      setIsConnected(true)
      
      // Wi-Fi / connection drop recovery: refetch all notifications and dashboard data when reconnecting
      queryClient.invalidateQueries()
    })

    newSocket.on('disconnect', (reason) => {
      console.warn('[Socket] Disconnected. Reason:', reason)
      setIsConnected(false)
    })

    newSocket.on('connect_error', (error) => {
      console.error('[Socket] Connection Error:', error)
    })

    // Listen to online users updates
    newSocket.on('onlineUsersUpdated', (users: OnlineUser[]) => {
      setOnlineUsers(users)
    })

    // Listen to notification event
    newSocket.on('notificationCreated', () => {
      console.log('[Socket] New notification received. Invalidating notifications cache.')
      queryClient.invalidateQueries({ queryKey: ['notifications'] })
    })

    // Invalidate activity feed / audit logs
    newSocket.on('activityCreated', () => {
      console.log('[Socket] Audit log activity received. Invalidating audit-logs.')
      queryClient.invalidateQueries({ queryKey: ['audit-logs'] })
    })

    // --- REAL-TIME QUERY SYNC (Optimistic and Invalidation) ---

    // 1. Tasks
    newSocket.on('taskCreated', () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] })
    })
    newSocket.on('taskDeleted', () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] })
    })
    newSocket.on('taskUpdated', (updatedTask) => {
      console.log('[Socket] Task updated. Performing in-place cache update.')
      queryClient.setQueriesData({ queryKey: ['tasks'] }, (old: any) => {
        if (!old || !old.data) return old
        return {
          ...old,
          data: old.data.map((t: any) => t._id === updatedTask._id ? updatedTask : t)
        }
      })
    })
    newSocket.on('taskAssigned', (updatedTask) => {
      console.log('[Socket] Task assigned. Performing in-place cache update.')
      queryClient.setQueriesData({ queryKey: ['tasks'] }, (old: any) => {
        if (!old || !old.data) return old
        return {
          ...old,
          data: old.data.map((t: any) => t._id === updatedTask._id ? updatedTask : t)
        }
      })
    })

    // 2. Patients
    newSocket.on('patientCreated', () => {
      queryClient.invalidateQueries({ queryKey: ['patients'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] })
    })
    newSocket.on('patientDeleted', () => {
      queryClient.invalidateQueries({ queryKey: ['patients'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] })
    })
    newSocket.on('patientUpdated', (updatedPatient) => {
      queryClient.setQueriesData({ queryKey: ['patients'] }, (old: any) => {
        if (!old || !old.data) return old
        return {
          ...old,
          data: old.data.map((p: any) => p._id === updatedPatient._id ? updatedPatient : p)
        }
      })
    })

    // 3. Patient Requests
    newSocket.on('patientRequestCreated', () => {
      queryClient.invalidateQueries({ queryKey: ['patient-requests'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] })
    })
    newSocket.on('patientRequestDeleted', () => {
      queryClient.invalidateQueries({ queryKey: ['patient-requests'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] })
    })
    newSocket.on('patientRequestAssigned', (updatedRequest) => {
      queryClient.setQueriesData({ queryKey: ['patient-requests'] }, (old: any) => {
        if (!old || !old.data) return old
        return {
          ...old,
          data: old.data.map((r: any) => r._id === updatedRequest._id ? updatedRequest : r)
        }
      })
    })
    newSocket.on('patientRequestCompleted', (updatedRequest) => {
      queryClient.setQueriesData({ queryKey: ['patient-requests'] }, (old: any) => {
        if (!old || !old.data) return old
        return {
          ...old,
          data: old.data.map((r: any) => r._id === updatedRequest._id ? updatedRequest : r)
        }
      })
    })

    // 4. Lab Requests
    newSocket.on('labRequestCreated', () => {
      queryClient.invalidateQueries({ queryKey: ['lab-requests'] })
    })
    newSocket.on('labRequestUpdated', (updatedRequest) => {
      queryClient.setQueriesData({ queryKey: ['lab-requests'] }, (old: any) => {
        if (!old || !old.data) return old
        return {
          ...old,
          data: old.data.map((r: any) => r._id === updatedRequest._id ? updatedRequest : r)
        }
      })
    })

    // 5. Maintenance Tickets
    newSocket.on('maintenanceTicketCreated', () => {
      queryClient.invalidateQueries({ queryKey: ['maintenance-tickets'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] })
    })
    newSocket.on('maintenanceTicketAssigned', (updatedTicket) => {
      queryClient.setQueriesData({ queryKey: ['maintenance-tickets'] }, (old: any) => {
        if (!old || !old.data) return old
        return {
          ...old,
          data: old.data.map((t: any) => t._id === updatedTicket._id ? updatedTicket : t)
        }
      })
    })
    newSocket.on('maintenanceTicketUpdated', (updatedTicket) => {
      queryClient.setQueriesData({ queryKey: ['maintenance-tickets'] }, (old: any) => {
        if (!old || !old.data) return old
        return {
          ...old,
          data: old.data.map((t: any) => t._id === updatedTicket._id ? updatedTicket : t)
        }
      })
    })
    newSocket.on('maintenanceTicketResolved', (updatedTicket) => {
      queryClient.setQueriesData({ queryKey: ['maintenance-tickets'] }, (old: any) => {
        if (!old || !old.data) return old
        return {
          ...old,
          data: old.data.map((t: any) => t._id === updatedTicket._id ? updatedTicket : t)
        }
      })
    })

    // 6. Inventory Items
    newSocket.on('inventoryAssigned', (updatedItem) => {
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] })
      queryClient.setQueriesData({ queryKey: ['inventory-items'] }, (old: any) => {
        if (!old || !old.data) return old
        return {
          ...old,
          data: old.data.map((i: any) => i._id === updatedItem._id ? updatedItem : i)
        }
      })
    })
    newSocket.on('inventoryReturned', (updatedItem) => {
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] })
      queryClient.setQueriesData({ queryKey: ['inventory-items'] }, (old: any) => {
        if (!old || !old.data) return old
        return {
          ...old,
          data: old.data.map((i: any) => i._id === updatedItem._id ? updatedItem : i)
        }
      })
    })
    newSocket.on('inventoryDamaged', (updatedItem) => {
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] })
      queryClient.setQueriesData({ queryKey: ['inventory-items'] }, (old: any) => {
        if (!old || !old.data) return old
        return {
          ...old,
          data: old.data.map((i: any) => i._id === updatedItem._id ? updatedItem : i)
        }
      })
    })

    // 7. Rooms
    newSocket.on('roomCreated', () => {
      queryClient.invalidateQueries({ queryKey: ['rooms'] })
    })
    newSocket.on('roomUpdated', () => {
      queryClient.invalidateQueries({ queryKey: ['rooms'] })
    })

    // 8. User / Settings
    newSocket.on('userCreated', () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
    })
    newSocket.on('userUpdated', () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
    })
    newSocket.on('settingsUpdated', () => {
      queryClient.invalidateQueries({ queryKey: ['settings'] })
    })

    // 9. Personal updates (My Work)
    newSocket.on('myWorkUpdated', () => {
      console.log('[Socket] My Work updated. Invalidate user tasks & request caches.')
      const staffKey = user.staffId || 'none'
      queryClient.invalidateQueries({ queryKey: ['tasks', staffKey] })
      queryClient.invalidateQueries({ queryKey: ['patient-requests', staffKey] })
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] })
    })

    // Listen to generic dashboardUpdated
    newSocket.on('dashboardUpdated', () => {
      console.log('[Socket] Dashboard updated. Invalidating all dashboard caches.')
      queryClient.invalidateQueries({ queryKey: ['tasks'] })
      queryClient.invalidateQueries({ queryKey: ['patients'] })
      queryClient.invalidateQueries({ queryKey: ['patient-requests'] })
      queryClient.invalidateQueries({ queryKey: ['maintenance-tickets'] })
      queryClient.invalidateQueries({ queryKey: ['inventory-items'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] })
    })

    setSocket(newSocket)

    return () => {
      console.log('[Socket] Disconnecting socket.')
      newSocket.disconnect()
    }
  }, [queryClient, pathname])

  return (
    <SocketContext.Provider value={{ socket, isConnected, onlineUsers }}>
      {children}
    </SocketContext.Provider>
  )
}
