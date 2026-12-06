'use client'

import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import type { AuditLog } from '@/services/auditLog.service'
import { format } from 'date-fns'
import { CheckCircle, XCircle, User, Wrench, Package, Bed, UserCheck, ClipboardList, Info } from 'lucide-react'

interface AuditLogsTimelineProps {
  logs: AuditLog[]
}

const getModuleFromAction = (action?: string): string => {
  if (!action) return 'System'
  const act = action.toUpperCase()
  if (act.startsWith('PATIENT_')) return 'Patient'
  if (act.startsWith('INVENTORY_')) return 'Inventory'
  if (act.startsWith('ROOM_')) return 'Rooms'
  if (act.startsWith('MAINTENANCE_')) return 'Maintenance'
  if (act.startsWith('TASK_')) return 'Tasks'
  if (act.startsWith('USER_') || act.startsWith('STAFF_') || act.startsWith('AUTH_')) return 'Users'
  if (act.startsWith('REQUEST_')) return 'Requests'
  return 'System'
}

const getUserDisplayName = (log: any) => {
  if (log.performedBy) {
    return {
      name: log.performedBy.name || 'Unknown',
      sub: `Staff ID: ${log.performedBy.staffId || 'N/A'}`
    }
  }
  if (log.user) {
    return {
      name: log.user.name || 'Unknown',
      sub: log.user.email || `ID: ${log.user.userId || 'N/A'}`
    }
  }
  return {
    name: 'System / Unknown',
    sub: '—'
  }
}

const moduleIcons: Record<string, any> = {
  Patient: Bed,
  Inventory: Package,
  Rooms: Bed,
  Maintenance: Wrench,
  Tasks: ClipboardList,
  Users: UserCheck,
  System: Info,
}

export function AuditLogsTimeline({ logs }: AuditLogsTimelineProps) {
  if (logs.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground text-sm">No activities recorded for this duration.</p>
      </div>
    )
  }

  return (
    <div className="relative pl-6 border-l-2 border-border/80 space-y-6 ml-4 py-2">
      {logs.map((log) => {
        const mod = getModuleFromAction(log.action)
        const IconComponent = moduleIcons[mod] || Info
        const userDisplay = getUserDisplayName(log)
        
        return (
          <div key={log._id} className="relative group">
            {/* Timeline connector dot */}
            <div className="absolute -left-[35px] top-1 bg-background border-2 border-primary/40 rounded-full p-1.5 z-10 group-hover:border-primary transition-all">
              <IconComponent className="w-4 h-4 text-primary" />
            </div>

            {/* Content card */}
            <Card className="transition-all hover:shadow-md border-border">
              <CardContent className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1.5 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-foreground text-sm">
                      {log.action.replace(/_/g, ' ')}
                    </span>
                    <Badge variant="outline" className="text-[10px] scale-90 uppercase tracking-wide">
                      {mod}
                    </Badge>
                    <Badge
                      className={
                        log.status === 'success'
                          ? 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-200 scale-90 text-[10px] uppercase font-bold'
                          : 'bg-red-100 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-200 scale-90 text-[10px] uppercase font-bold'
                      }
                    >
                      {log.status}
                    </Badge>
                  </div>
                  
                  <p className="text-xs text-muted-foreground">
                    Performed by: <span className="font-medium text-foreground">{userDisplay.name}</span> ({userDisplay.sub})
                  </p>

                  {log.entityType && (
                    <p className="text-[11px] text-muted-foreground font-mono">
                      Target: {log.entityType} ({log.entityId})
                    </p>
                  )}

                  {log.errorMessage && (
                    <p className="text-xs text-red-600 dark:text-red-400 mt-1 italic">
                      Error: {log.errorMessage}
                    </p>
                  )}
                </div>

                <div className="text-right shrink-0">
                  <p className="text-xs font-medium text-muted-foreground">
                    {format(new Date(log.timestamp), 'PPpp')}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        )
      })}
    </div>
  )
}
