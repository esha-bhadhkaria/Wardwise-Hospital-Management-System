'use client'

import { useState, useEffect } from 'react'
import { useTheme } from 'next-themes'
import type { User } from '@/services/auth.service'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useAuth } from '@/hooks/useAuth'
import { useRouter } from 'next/navigation'
import {
  Sun,
  Moon,
  Settings,
  LogOut,
  ChevronDown,
  Bell,
  ChevronRight,
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface NavbarProps {
  user: User
  onToggleCollapse: () => void
  isCollapsed: boolean
}

interface NotificationItem {
  id?: string
  _id?: string
  title: string
  description: string
  type: 'emergency' | 'low_stock' | 'maintenance' | 'lab_request' | 'task' | 'general'
  createdAt: string
  roles?: string[]
  link: string
  readBy?: string[]
}

const mockNotifications: NotificationItem[] = [
  {
    id: 'n1',
    title: 'EMERGENCY: Room A101 Call',
    description: 'Patient requested emergency assistance in ICU A101.',
    type: 'emergency',
    createdAt: '2 mins ago',
    roles: ['admin', 'supervisor', 'nurse'],
    link: '/patient-requests',
  },
  {
    id: 'n2',
    title: 'Low Stock Alert: Oxygen Cylinder',
    description: 'Oxygen cylinders are below minimum threshold (2 left).',
    type: 'low_stock',
    createdAt: '15 mins ago',
    roles: ['admin', 'supervisor', 'nurse', 'doctor', 'lab_technician'],
    link: '/inventory',
  },
  {
    id: 'n3',
    title: 'Critical Maintenance: ELE-402',
    description: 'Short circuit reported in Lab Ventilator Socket.',
    type: 'maintenance',
    createdAt: '45 mins ago',
    roles: ['admin', 'supervisor', 'electrician'],
    link: '/maintenance',
  },
  {
    id: 'n4',
    title: 'Pending Lab Request: Blood Culture',
    description: 'PAT1008 blood culture request is pending technician check.',
    type: 'lab_request',
    createdAt: '1 hour ago',
    roles: ['admin', 'supervisor', 'lab_technician', 'doctor', 'nurse'],
    link: '/lab-requests',
  },
]

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '@/lib/axios'

export function Navbar({ user, onToggleCollapse, isCollapsed }: NavbarProps) {
  const { theme, setTheme } = useTheme()
  const { logout } = useAuth()
  const router = useRouter()
  const queryClient = useQueryClient()

  const isDark = theme === 'dark'
  const userRole = user.role?.name || ''

  // Fetch real database notifications
  const { data: dbNotifications = [] } = useQuery<NotificationItem[]>({
    queryKey: ['notifications'],
    queryFn: async () => {
      const response = await api.get('/notifications')
      return response.data.data
    },
    refetchOnWindowFocus: false,
  })

  // Mutation to mark single notification as read
  const markReadMutation = useMutation({
    mutationFn: (id: string) => api.put('/notifications/read', { id }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] })
    },
  })

  // Mutation to mark all notifications as read
  const markAllReadMutation = useMutation({
    mutationFn: () => api.put('/notifications/read-all'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] })
    },
  })

  const unreadNotifications = dbNotifications.filter((n) => !n.readBy?.includes(user.staffId))

  return (
    <header className="h-16 border-b border-border bg-card flex items-center justify-between px-4 md:px-6 gap-4 shadow-sm">
      {/* Sidebar Toggle */}
      <Button
        size="icon"
        variant="ghost"
        onClick={onToggleCollapse}
        className="hidden md:flex h-9 w-9 shrink-0 text-muted-foreground hover:text-foreground"
        title={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
      >
        <ChevronRight className={cn('w-5 h-5 transition-transform duration-300', !isCollapsed && 'rotate-180')} />
      </Button>

      {/* Right Section */}
      <div className="flex items-center gap-2 md:gap-4 ml-auto">
        {/* Notifications */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              size="icon"
              variant="ghost"
              className="relative text-muted-foreground hover:text-foreground"
            >
              <Bell className="w-5 h-5" />
              {unreadNotifications.length > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full animate-pulse" />
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80">
            <DropdownMenuLabel className="font-bold flex justify-between items-center">
              <span>Notifications</span>
              <div className="flex items-center gap-2">
                {unreadNotifications.length > 0 && (
                  <button
                    onClick={(e) => {
                      e.preventDefault()
                      markAllReadMutation.mutate()
                    }}
                    className="text-[10px] text-primary hover:underline font-semibold cursor-pointer border-0 bg-transparent p-0"
                  >
                    Mark all read
                  </button>
                )}
                <span className="bg-red-100 text-red-800 text-[10px] font-semibold px-2 py-0.5 rounded-full dark:bg-red-900/30 dark:text-red-200">
                  {unreadNotifications.length} New
                </span>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            {dbNotifications.length === 0 ? (
              <div className="p-4 text-center text-sm text-muted-foreground">No alerts.</div>
            ) : (
              <div className="max-h-[300px] overflow-y-auto">
                {dbNotifications.map((n) => {
                  const isUnread = !n.readBy?.includes(user.staffId)
                  const timeStr = n.createdAt
                    ? new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                    : ''
                  return (
                    <DropdownMenuItem
                      key={n._id}
                      onClick={() => {
                        if (n._id && isUnread) {
                          markReadMutation.mutate(n._id)
                        }
                        router.push(n.link || '#')
                      }}
                      className={cn(
                        "flex flex-col items-start gap-1 p-3 cursor-pointer hover:bg-muted border-b border-border last:border-b-0 transition-colors",
                        isUnread && "bg-primary/5 dark:bg-primary/10 font-medium"
                      )}
                    >
                      <div className="flex justify-between w-full text-xs font-semibold text-foreground">
                        <span className={cn(n.type === 'emergency' && 'text-red-500 font-bold')}>
                          {n.title}
                        </span>
                        <span className="text-[10px] text-muted-foreground">{timeStr}</span>
                      </div>
                      <p className="text-xs text-muted-foreground line-clamp-2">{n.description}</p>
                    </DropdownMenuItem>
                  )
                })}
              </div>
            )}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Theme Toggle */}
        <Button
          size="icon"
          variant="ghost"
          onClick={() => setTheme(isDark ? 'light' : 'dark')}
          title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
          className="text-muted-foreground hover:text-foreground"
        >
          {isDark ? (
            <Sun className="w-5 h-5" />
          ) : (
            <Moon className="w-5 h-5" />
          )}
        </Button>

        {/* User Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className="flex items-center gap-2 h-9 border border-border/40 rounded-xl"
            >
              <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-bold text-xs uppercase shadow-sm">
                {user.name.charAt(0)}
              </div>
              <span className="hidden sm:inline text-sm font-medium">{user.name}</span>
              <ChevronDown className="w-4 h-4 text-muted-foreground" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel className="flex flex-col">
              <span>{user.name}</span>
              <span className="text-xs font-normal text-muted-foreground">
                {user.email}
              </span>
            </DropdownMenuLabel>
            <DropdownMenuLabel className="text-xs font-normal text-muted-foreground py-0.5">
              Staff ID: {user.staffId}
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            {userRole !== 'patient_room' && (
              <>
                <DropdownMenuItem
                  onClick={() => router.push('/settings')}
                  className="flex items-center gap-2 cursor-pointer"
                >
                  <Settings className="w-4 h-4" />
                  <span>Settings</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
              </>
            )}
            <DropdownMenuItem
              onClick={logout}
              className="flex items-center gap-2 cursor-pointer text-red-600 dark:text-red-400 font-semibold"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
