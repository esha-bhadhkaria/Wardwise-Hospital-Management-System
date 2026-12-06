'use client'

import { useState } from 'react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { AuditLog } from '@/services/auditLog.service'
import { TableSkeleton } from '@/components/ui/loading-skeleton'
import { EmptyState } from '@/components/ui/empty-state'
import { ShieldAlert, Eye } from 'lucide-react'
import { format } from 'date-fns'
import { AuditLogDetailsSheet } from './audit-log-details-sheet'

interface AuditLogsTableProps {
  logs: AuditLog[]
  isLoading: boolean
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

export function AuditLogsTable({ logs, isLoading }: AuditLogsTableProps) {
  const [viewingLog, setViewingLog] = useState<AuditLog | null>(null)

  if (isLoading) return <TableSkeleton rows={5} cols={7} />

  if (logs.length === 0) {
    return (
      <EmptyState
        icon={ShieldAlert}
        title="No audit logs found"
        description="Try adjusting your filters or date selection."
      />
    )
  }

  return (
    <div className="rounded-lg border border-border overflow-x-auto w-full">
      <Table>
        <TableHeader>
          <TableRow className="bg-card/50">
            <TableHead>Timestamp</TableHead>
            <TableHead>User / Executor</TableHead>
            <TableHead>Module</TableHead>
            <TableHead>Action</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Details</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {logs.map((log) => {
            const userDisplay = getUserDisplayName(log)
            const derivedModule = getModuleFromAction(log.action)
            
            return (
              <TableRow key={log._id} className="hover:bg-muted/50 text-sm">
                <TableCell className="font-mono text-xs">
                  {(() => {
                    try {
                      return format(new Date(log.timestamp), 'MMM dd, yyyy HH:mm:ss')
                    } catch {
                      return '—'
                    }
                  })()}
                </TableCell>
                <TableCell>
                  <div>
                    <p className="font-semibold text-foreground">{userDisplay.name}</p>
                    <p className="text-xs text-muted-foreground">{userDisplay.sub}</p>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className="capitalize select-none">{derivedModule}</Badge>
                </TableCell>
                <TableCell className="font-medium max-w-[200px] truncate" title={log.action}>
                  {log.action.replace(/_/g, ' ')}
                </TableCell>
                <TableCell>
                  <Badge
                    className={
                      log.status === 'success'
                        ? 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-200 uppercase font-bold text-[10px] scale-90'
                        : 'bg-red-100 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-200 uppercase font-bold text-[10px] scale-90'
                    }
                  >
                    {log.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-xs text-muted-foreground max-w-xs truncate">
                  {log.errorMessage ? (
                    <span className="text-red-500 font-medium">Error: {log.errorMessage}</span>
                  ) : log.entityType ? (
                    <span>{log.entityType} ({log.entityId})</span>
                  ) : (
                    <span>—</span>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="sm" onClick={() => setViewingLog(log)} className="h-8 w-8 p-0">
                    <Eye className="w-4 h-4" />
                  </Button>
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>

      {viewingLog && (
        <AuditLogDetailsSheet
          log={viewingLog}
          open={!!viewingLog}
          onOpenChange={(open) => !open && setViewingLog(null)}
        />
      )}
    </div>
  )
}
