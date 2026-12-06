'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  ArrowRight,
  CheckCircle2,
  Package,
  Users,
  Clock,
  AlertOctagon,
  Utensils,
  Sparkles,
  HelpCircle,
  Stethoscope,
  Activity,
} from 'lucide-react'
import { useTasks } from '@/hooks/useTasks'
import { usePatients } from '@/hooks/usePatient'
import { useRooms } from '@/hooks/useRoom'
import { useFetchInventoryItems } from '@/hooks/useInventory'
import { usePatientRequests, useCreatePatientRequest } from '@/hooks/usePatientRequest'
import { useFetchAuditLogs } from '@/hooks/useAuditLog'
import { useAuth } from '@/hooks/useAuth'
import { useToast } from '@/components/providers/toast-provider'
import { CreateTaskDialog } from '@/components/tasks/create-task-dialog'
import { CreatePatientDialog } from '@/components/patients/create-patient-dialog'
import { formatDistanceToNowStrict } from 'date-fns'

interface ActivityItem {
  id: string
  title: string
  description?: string
  timestamp: string
  roles?: string[]
  status?: string
}

function getRelativeTimeString(dateInput?: string | Date): string {
  if (!dateInput) return 'Recently'
  try {
    const d = typeof dateInput === 'string' ? new Date(dateInput) : dateInput
    if (isNaN(d.getTime())) return 'Recently'
    return formatDistanceToNowStrict(d, { addSuffix: true })
  } catch {
    return 'Recently'
  }
}

function isLogRelevantForRole(log: any, role: string, roomNumber?: string): boolean {
  if (!role || role === 'admin' || role === 'supervisor') return true

  const action = log.action || ''
  const reqType = log.target?.requestType || ''
  const taskType = log.target?.taskType || ''
  const room = log.target?.roomNumber || ''

  if (role === 'patient_room') {
    return !!roomNumber && room.toLowerCase() === roomNumber.toLowerCase()
  }

  if (role === 'cleaner') {
    return reqType === 'cleaning' || taskType === 'cleaning' || action.includes('CLEAN')
  }

  if (role === 'cook') {
    return reqType === 'food_water' || taskType === 'dietary' || action.includes('FOOD') || action.includes('MEAL')
  }

  if (role === 'electrician') {
    return action.startsWith('MAINTENANCE_') || taskType === 'maintenance' || action.includes('MAINTENANCE')
  }

  if (role === 'lab_technician') {
    return action.startsWith('LAB_') || reqType === 'lab_request' || action.includes('LAB')
  }

  if (role === 'doctor' || role === 'nurse') {
    return (
      action.startsWith('PATIENT_') ||
      action.startsWith('TASK_') ||
      action.startsWith('PATIENT_REQUEST_') ||
      action.startsWith('LAB_')
    )
  }

  return true
}

function formatAuditLogTitle(log: any): string {
  const userName = log.performedBy?.name || log.user?.name || (log.performedBy?.role ? `${log.performedBy.role} staff` : 'System')
  const details = log.details || ''
  const roomStr = log.target?.roomNumber ? ` (Room ${log.target.roomNumber})` : ''
  const action = log.action || ''

  switch (action) {
    case 'TASK_CREATED':
      return `New Task created: ${details}${roomStr} by ${userName}`
    case 'TASK_COMPLETED':
      return `Task completed: ${details}${roomStr} by ${userName}`
    case 'TASK_UPDATED':
      return `Task updated: ${details}${roomStr} by ${userName}`
    case 'PATIENT_CREATED':
      return `New Patient admitted${roomStr} by ${userName}`
    case 'PATIENT_UPDATED':
      return `Patient record updated${roomStr} by ${userName}`
    case 'PATIENT_REQUEST_CREATED':
      return `New Patient Request: ${details}${roomStr} by ${userName}`
    case 'PATIENT_REQUEST_COMPLETED':
      return `Patient Request completed: ${details}${roomStr} by ${userName}`
    case 'PATIENT_REQUEST_ASSIGNED':
      return `Patient Request assigned: ${details}${roomStr}`
    case 'MAINTENANCE_CREATED':
      return `Maintenance Ticket raised: ${details}${roomStr} by ${userName}`
    case 'MAINTENANCE_RESOLVED':
      return `Maintenance Ticket resolved${roomStr} by ${userName}`
    case 'MAINTENANCE_ASSIGNED':
      return `Maintenance Ticket assigned: ${details}${roomStr}`
    default:
      return `${details || action.replace(/_/g, ' ')}${roomStr} by ${userName}`
  }
}

export default function DashboardPage() {
  const { user } = useAuth()
  const router = useRouter()
  const { success, error } = useToast()
  const createRequest = useCreatePatientRequest()

  const [showCreateTask, setShowCreateTask] = useState(false)
  const [showCreatePatient, setShowCreatePatient] = useState(false)

  const isRoom = user?.role?.name === 'patient_room'
  const userRole = user?.role?.name || ''
  const assignedRoom = user?.assignedRoom || ''

  // Staff Stats
  const { data: tasksData, isLoading: tasksLoading } = useTasks({ status: 'active', limit: 1, enabled: !isRoom })
  const { data: recentTasksData, isLoading: recentTasksLoading } = useTasks({
    limit: 10,
    sort: '-updatedAt',
    enabled: !isRoom,
  })
  const { data: patientsData, isLoading: patientsLoading } = usePatients({ limit: 1, enabled: !isRoom })
  const { data: inventoryData, isLoading: inventoryLoading } = useFetchInventoryItems(1, 1, undefined, !isRoom)
  const { data: requestsData, isLoading: requestsLoading } = usePatientRequests({ status: 'active', limit: 1, enabled: !isRoom })

  // Room Specific Queries
  const { data: roomPatientsData } = usePatients({ roomNumber: assignedRoom, admissionStatus: 'admitted' })
  const roomPatients = roomPatientsData?.data || []

  const { data: roomTasksData } = useTasks({ roomNumber: assignedRoom, limit: 10 })
  const roomTasks = roomTasksData?.data || []

  const { data: roomRequestsData } = usePatientRequests({ roomNumber: assignedRoom, limit: 10 })
  const roomRequests = roomRequestsData?.data || []

  const stats = [
    {
      title: 'Active Tasks',
      description: 'Pending and in-progress',
      icon: <CheckCircle2 className="w-6 h-6" />,
      href: '/tasks',
      color: 'text-primary',
      bgColor: 'bg-primary/10 dark:bg-primary/20',
      value: tasksLoading ? '...' : (tasksData?.totalTasks ?? 0),
    },
    {
      title: 'Patients',
      description: 'Currently admitted',
      icon: <Users className="w-6 h-6" />,
      href: '/patients',
      color: 'text-accent',
      bgColor: 'bg-accent/10 dark:bg-accent/20',
      value: patientsLoading ? '...' : (patientsData?.totalPatients ?? 0),
    },
    {
      title: 'Inventory',
      description: 'Stock items',
      icon: <Package className="w-6 h-6" />,
      href: '/inventory',
      color: 'text-secondary',
      bgColor: 'bg-secondary/10 dark:bg-secondary/20',
      value: inventoryLoading ? '...' : (inventoryData?.totalItems ?? 0),
    },
    {
      title: 'Active Requests',
      description: 'Pending requests',
      icon: <Clock className="w-6 h-6" />,
      href: '/patient-requests',
      color: 'text-accent',
      bgColor: 'bg-accent/10 dark:bg-accent/20',
      value: requestsLoading ? '...' : (requestsData?.totalRequests ?? 0),
    },
  ]

  // Role-based filtering for recent activities (max 10 items)
  const now = Date.now()
  const fallbackActivities: ActivityItem[] = [
    {
      id: 'a1',
      title: 'New Blood Test Lab Request generated for Patient PAT1002',
      timestamp: new Date(now - 5 * 60 * 1000).toISOString(),
      roles: ['admin', 'supervisor', 'doctor', 'nurse', 'lab_technician'],
    },
    {
      id: 'a2',
      title: 'Vitals Check Task completed for Room 204',
      timestamp: new Date(now - 12 * 60 * 1000).toISOString(),
      roles: ['admin', 'supervisor', 'nurse', 'doctor'],
    },
    {
      id: 'a3',
      title: 'Cleaning Request completed for room ICU-101',
      timestamp: new Date(now - 25 * 60 * 1000).toISOString(),
      roles: ['admin', 'supervisor', 'cleaner'],
    },
    {
      id: 'a4',
      title: 'Meal Request (Low Sodium Dinner) prepared and delivered',
      timestamp: new Date(now - 40 * 60 * 1000).toISOString(),
      roles: ['admin', 'supervisor', 'cook'],
    },
    {
      id: 'a5',
      title: 'AC unit repaired in Room Private-302',
      timestamp: new Date(now - 60 * 60 * 1000).toISOString(),
      roles: ['admin', 'supervisor', 'electrician'],
    },
    {
      id: 'a6',
      title: 'Urgent Lab Result (Urinalysis) ready for Dr. Smith review',
      timestamp: new Date(now - 2 * 60 * 60 * 1000).toISOString(),
      roles: ['admin', 'supervisor', 'doctor', 'lab_technician'],
    },
    {
      id: 'a7',
      title: 'Emergency call resolved by Attending Nurse',
      timestamp: new Date(now - 3 * 60 * 60 * 1000).toISOString(),
      roles: ['admin', 'supervisor', 'nurse', 'patient_room'],
    },
  ]

  // Fetch real audit logs from MongoDB
  const { data: auditLogsData, isLoading: auditLogsLoading } = useFetchAuditLogs(1, 30, undefined, !isRoom)
  const auditLogs = auditLogsData?.data || []

  // Filter audit logs based on logged in user's role
  const roleAuditLogs = auditLogs.filter((log: any) => isLogRelevantForRole(log, userRole, assignedRoom))

  const realAuditActivities: ActivityItem[] = roleAuditLogs.map((log: any) => ({
    id: log._id,
    title: formatAuditLogTitle(log),
    description: log.details,
    timestamp: log.timestamp || log.createdAt,
    status: log.status,
  }))

  const activitiesToShow: ActivityItem[] =
    realAuditActivities.length > 0
      ? realAuditActivities.slice(0, 10)
      : fallbackActivities
          .filter((act) => act.roles?.includes(userRole))
          .slice(0, 10)

  const handleQuickRequest = async (type: 'nurse_assistance' | 'food_water' | 'cleaning', label: string) => {
    try {
      await createRequest.mutateAsync({
        requestType: type,
        priority: 'normal',
        roomNumber: assignedRoom,
        ward: user?.assignedWard || 'ICU',
        requestedBy: 'patient',
        patientName: `Room ${assignedRoom} Patient`,
        description: `Kiosk automated ${label} request.`,
      })
      success('Request Created', `A ${label} request has been submitted successfully.`)
    } catch (err: any) {
      error('Failed to create request', err?.response?.data?.message ?? 'Please try again.')
    }
  }

  const handleEmergencyCall = async () => {
    try {
      await createRequest.mutateAsync({
        requestType: 'emergency',
        priority: 'emergency',
        roomNumber: assignedRoom,
        ward: user?.assignedWard || 'ICU',
        requestedBy: 'patient',
        patientName: `Room ${assignedRoom} Patient`,
        description: 'EMERGENCY CRITICAL BEDSIDE CALL TRIGGERED',
      })
      success('EMERGENCY TRIGGERED', 'Emergency services called. Assistance is on the way!')
    } catch (err: any) {
      error('Failed to trigger emergency', err?.response?.data?.message ?? 'Please contact staff immediately.')
    }
  }

  // Fetch room details for bedCount if terminal room mode
  const { data: roomInfoData } = useRooms({ search: assignedRoom, enabled: isRoom && !!assignedRoom })
  const currentRoom = roomInfoData?.data?.find(
    (r) => r.roomNumber.toLowerCase() === assignedRoom.toLowerCase()
  )
  const totalBeds = currentRoom?.bedCount || Math.max(3, roomPatients.length)

  // 1. BED GRID FOR TERMINAL MODE
  const usedPatientIds = new Set<string>()

  // Pass 1: Match patients with explicit bed number
  const bedsGrid = Array.from({ length: totalBeds }, (_, i) => {
    const bedNoStr = (i + 1).toString()

    const pat = roomPatients.find((p) => {
      if (!p || usedPatientIds.has(p._id)) return false
      if (!p.bedNumber) return false
      const cleaned = p.bedNumber.replace(/[^0-9]/g, '')
      return (
        cleaned === bedNoStr ||
        p.bedNumber.toLowerCase() === bedNoStr.toLowerCase() ||
        p.bedNumber.toLowerCase() === `bed ${bedNoStr}`.toLowerCase() ||
        p.bedNumber.toLowerCase() === `bed-${bedNoStr}`.toLowerCase()
      )
    })

    if (pat) {
      usedPatientIds.add(pat._id)
    }

    return {
      bed: `Bed ${bedNoStr}`,
      patient: pat || null,
    }
  })

  // Pass 2: Fill remaining unassigned admitted patients into open beds
  const unassignedPatients = roomPatients.filter((p) => !usedPatientIds.has(p._id))
  let unassignedIdx = 0
  for (let i = 0; i < bedsGrid.length && unassignedIdx < unassignedPatients.length; i++) {
    if (!bedsGrid[i].patient) {
      bedsGrid[i].patient = unassignedPatients[unassignedIdx]
      usedPatientIds.add(unassignedPatients[unassignedIdx]._id)
      unassignedIdx++
    }
  }

  if (isRoom) {
    return (
      <div className="flex-1 space-y-8 p-4 md:p-8 bg-background">
        {/* Terminal Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-6 rounded-2xl border border-border/80 bg-gradient-to-r from-card to-muted/20 shadow-md">
          <div>
            <span className="text-xs font-bold text-primary uppercase tracking-widest px-2.5 py-1 bg-primary/10 rounded-full">
              Bedside Terminal Mode
            </span>
            <h1 className="text-3xl font-extrabold text-foreground mt-3">Room {assignedRoom}</h1>
            <p className="text-sm text-muted-foreground mt-1.5">
              Ward: {user?.assignedWard || 'General'} | Device Terminal: {user?.staffId}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <Button
              onClick={handleEmergencyCall}
              className="px-8 py-6 text-lg font-black bg-red-600 hover:bg-red-700 text-white rounded-xl shadow-lg border-2 border-red-500 shadow-red-500/20 active:scale-95 transition-all flex gap-3 animate-pulse cursor-pointer"
            >
              <AlertOctagon className="w-6 h-6" />
              EMERGENCY CALL
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Bed Grid & Attending Info */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="card-elevated border-border/60">
              <CardHeader className="pb-3 border-b border-border/40">
                <CardTitle className="text-xl flex items-center gap-2">
                  <Activity className="w-5 h-5 text-primary" /> Room Occupancy Status
                </CardTitle>
                <CardDescription>Admitted patients in this terminal room location</CardDescription>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {bedsGrid.map((b) => (
                    <div
                      key={b.bed}
                      className={`p-4 rounded-xl border flex flex-col justify-between min-h-[140px] transition-all ${b.patient
                          ? 'border-primary/30 bg-primary/5 dark:bg-primary/10 shadow-sm'
                          : 'border-border/60 bg-muted/20 border-dashed text-muted-foreground'
                        }`}
                    >
                      <div className="flex justify-between items-start">
                        <span className="text-xs font-bold font-mono tracking-wider text-muted-foreground">
                          {b.bed}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${b.patient
                              ? 'bg-green-100 text-green-800 dark:bg-green-950/40 dark:text-green-300'
                              : 'bg-muted text-muted-foreground'
                            }`}
                        >
                          {b.patient ? 'Admitted' : 'Available'}
                        </span>
                      </div>

                      {b.patient ? (
                        <div className="mt-3">
                          <h4 className="font-extrabold text-foreground text-sm truncate">{b.patient.name}</h4>
                          <p className="text-xs text-muted-foreground mt-1 capitalize">
                            {b.patient.age} Yrs • {b.patient.gender}
                          </p>
                          <div className="mt-2 pt-2 border-t border-border/40 text-[10px] space-y-1">
                            <p><strong>Doctor:</strong> {b.patient.assignedDoctor?.name || 'Dr. Assigned'}</p>
                            <p><strong>ID:</strong> {b.patient.patientId}</p>
                          </div>
                        </div>
                      ) : (
                        <div className="mt-4 text-center py-2">
                          <p className="text-xs font-semibold">Vacant Bed</p>
                          <p className="text-[10px] text-muted-foreground mt-0.5">Ready for admission</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Quick Request Actions */}
            <Card className="card-elevated border-border/60">
              <CardHeader className="pb-3 border-b border-border/40">
                <CardTitle className="text-xl">Quick Kiosk Requests</CardTitle>
                <CardDescription>Instant bedside notifications sent to nurse station</CardDescription>
              </CardHeader>
              <CardContent className="pt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Button
                  variant="outline"
                  onClick={() => handleQuickRequest('nurse_assistance', 'Nursing Assistance')}
                  className="py-8 h-auto flex flex-col gap-2 rounded-xl hover:bg-primary/5 hover:text-primary transition-all cursor-pointer"
                >
                  <Stethoscope className="w-6 h-6 text-primary" />
                  <span className="font-bold text-sm">Call Nurse</span>
                </Button>
                <Button
                  variant="outline"
                  onClick={() => handleQuickRequest('food_water', 'Food / Water')}
                  className="py-8 h-auto flex flex-col gap-2 rounded-xl hover:bg-accent/5 hover:text-accent transition-all cursor-pointer"
                >
                  <Utensils className="w-6 h-6 text-accent" />
                  <span className="font-bold text-sm">Request Food/Water</span>
                </Button>
                <Button
                  variant="outline"
                  onClick={() => handleQuickRequest('cleaning', 'Room Cleaning')}
                  className="py-8 h-auto flex flex-col gap-2 rounded-xl hover:bg-secondary/5 hover:text-secondary transition-all cursor-pointer"
                >
                  <Sparkles className="w-6 h-6 text-secondary" />
                  <span className="font-bold text-sm">Request Cleaning</span>
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Active Terminal Requests & Tasks */}
          <div className="space-y-6">
            <Card className="card-elevated border-border/60">
              <CardHeader className="pb-2 border-b border-border/40">
                <CardTitle className="text-lg">Pending Requests</CardTitle>
              </CardHeader>
              <CardContent className="pt-4 px-4 max-h-[220px] overflow-y-auto space-y-3">
                {roomRequests.length === 0 ? (
                  <p className="text-xs text-muted-foreground text-center py-4">No active room requests</p>
                ) : (
                  roomRequests.map((req) => (
                    <div key={req._id} className="p-3 rounded-lg bg-muted/40 border border-border/40 text-xs">
                      <div className="flex justify-between font-semibold">
                        <span className="capitalize">{req.requestType.replace('_', ' ')}</span>
                        <span className="text-[10px] text-primary uppercase">{req.status}</span>
                      </div>
                      <p className="text-muted-foreground text-[10px] mt-1">{req.description || 'No description'}</p>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            <Card className="card-elevated border-border/60">
              <CardHeader className="pb-2 border-b border-border/40">
                <CardTitle className="text-lg">Room Tasks</CardTitle>
              </CardHeader>
              <CardContent className="pt-4 px-4 max-h-[220px] overflow-y-auto space-y-3">
                {roomTasks.length === 0 ? (
                  <p className="text-xs text-muted-foreground text-center py-4">No active room tasks</p>
                ) : (
                  roomTasks.map((t) => (
                    <div key={t._id} className="p-3 rounded-lg bg-muted/40 border border-border/40 text-xs">
                      <div className="flex justify-between font-semibold">
                        <span>{t.taskTitle}</span>
                        <span className="text-[10px] text-accent uppercase">{t.status}</span>
                      </div>
                      <p className="text-muted-foreground text-[10px] mt-1">{t.description}</p>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    )
  }

  // 2. STANDARD STAFF VIEW
  return (
    <div className="flex-1 space-y-8 p-4 md:p-8 bg-background">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-foreground tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground mt-2">
          Welcome back! Here&apos;s an overview of your hospital operations.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Link key={stat.href} href={stat.href}>
            <Card className="card-elevated h-full hover:shadow-lg hover:border-primary/20 transition-all duration-300 cursor-pointer group">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-sm font-bold text-muted-foreground group-hover:text-primary transition-colors">
                      {stat.title}
                    </CardTitle>
                    <CardDescription className="text-xs mt-0.5">{stat.description}</CardDescription>
                  </div>
                  <div className={`p-2.5 rounded-xl transition-transform group-hover:scale-110 duration-300 ${stat.bgColor}`}>
                    <div className={stat.color}>{stat.icon}</div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-extrabold text-foreground">{stat.value}</div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Recent Activity / Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <Card className="card-elevated lg:col-span-1 border-border/60">
          <CardHeader className="border-b border-border/40 pb-3">
            <CardTitle className="text-lg">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 pt-4">
            <Button
              className="w-full justify-start py-5 h-auto text-sm cursor-pointer hover:bg-primary/5 hover:text-primary"
              variant="outline"
              onClick={() => setShowCreateTask(true)}
            >
              <CheckCircle2 className="w-4 h-4 mr-2.5 text-primary" />
              Create Task
            </Button>
            <Button
              className="w-full justify-start py-5 h-auto text-sm cursor-pointer hover:bg-accent/5 hover:text-accent"
              variant="outline"
              onClick={() => setShowCreatePatient(true)}
            >
              <Users className="w-4 h-4 mr-2.5 text-accent" />
              Add Patient
            </Button>
            <Button
              className="w-full justify-start py-5 h-auto text-sm cursor-pointer hover:bg-secondary/5 hover:text-secondary"
              variant="outline"
              onClick={() => router.push('/patient-requests')}
            >
              <Clock className="w-4 h-4 mr-2.5 text-secondary" />
              View Requests
            </Button>
          </CardContent>
        </Card>

        {/* Dynamic Activity Feed */}
        <Card className="card-elevated lg:col-span-2 border-border/60">
          <CardHeader className="border-b border-border/40 pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <Activity className="w-5 h-5 text-primary" /> Recent Activities
            </CardTitle>
            <CardDescription>Filtered updates corresponding to your role</CardDescription>
          </CardHeader>
          <CardContent className="pt-4 max-h-[340px] overflow-y-auto space-y-4">
            {auditLogsLoading ? (
              <p className="text-sm text-muted-foreground text-center py-6">Loading recent activities...</p>
            ) : activitiesToShow.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">No recent updates.</p>
            ) : (
              activitiesToShow.map((act) => (
                <div key={act.id} className="flex justify-between items-start gap-4 text-sm border-b border-border/40 last:border-b-0 pb-3 last:pb-0">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-foreground">{act.title}</p>
                      {act.status && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full capitalize bg-primary/10 text-primary">
                          {act.status}
                        </span>
                      )}
                    </div>
                    {act.description && (
                      <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{act.description}</p>
                    )}
                    <p className="text-[10px] text-muted-foreground mt-1 font-medium">{getRelativeTimeString(act.timestamp)}</p>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* CREATE DIALOGS */}
      {showCreateTask && (
        <CreateTaskDialog open={showCreateTask} onOpenChange={setShowCreateTask} />
      )}
      {showCreatePatient && (
        <CreatePatientDialog open={showCreatePatient} onOpenChange={setShowCreatePatient} />
      )}
    </div>
  )
}
