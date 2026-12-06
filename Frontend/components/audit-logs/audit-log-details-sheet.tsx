'use client'

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Badge } from '@/components/ui/badge'
import type { AuditLog } from '@/services/auditLog.service'
import { format } from 'date-fns'
import { Shield, Clock, Terminal, Laptop, Activity } from 'lucide-react'

interface AuditLogDetailsSheetProps {
  log: AuditLog
  open: boolean
  onOpenChange: (open: boolean) => void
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
      sub: `Staff ID: ${log.performedBy.staffId || 'N/A'}`,
      role: log.performedBy.role || 'Staff'
    }
  }
  if (log.user) {
    return {
      name: log.user.name || 'Unknown',
      sub: log.user.email || `ID: ${log.user.userId || 'N/A'}`,
      role: log.user.role || 'User'
    }
  }
  return {
    name: 'System / Unknown',
    sub: '—',
    role: 'System'
  }
}

export function AuditLogDetailsSheet({ log, open, onOpenChange }: AuditLogDetailsSheetProps) {
  const userDisplay = getUserDisplayName(log)
  const derivedModule = getModuleFromAction(log.action)

  const safeDate = (dateStr?: string) => {
    if (!dateStr) return '—'
    try {
      return format(new Date(dateStr), 'PPP p')
    } catch {
      return '—'
    }
  }

  // Format changes before/after as pretty JSON strings
  const changesBefore = log.changes?.before ? JSON.stringify(log.changes.before, null, 2) : null
  const changesAfter = log.changes?.after ? JSON.stringify(log.changes.after, null, 2) : null

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:w-[540px] max-w-xl max-h-screen overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-primary" />
            Audit Log Details
          </SheetTitle>
          <SheetDescription>
            Activity event records, target entities, and database transactions.
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-6 mt-6">
          {/* Header section */}
          <div className="flex justify-between items-start pb-4 border-b border-border">
            <div>
              <h2 className="text-lg font-bold text-foreground capitalize">
                {log.action ? log.action.replace(/_/g, ' ') : 'Unknown Action'}
              </h2>
              <p className="text-xs text-muted-foreground font-mono mt-0.5">
                Module: <span className="font-semibold text-foreground">{derivedModule}</span>
              </p>
            </div>
            <Badge
              className={
                log.status === 'success'
                  ? 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-200 uppercase font-bold text-[10px]'
                  : 'bg-red-100 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-200 uppercase font-bold text-[10px]'
              }
            >
              {log.status}
            </Badge>
          </div>

          {/* Action Details Grid */}
          <div className="space-y-3">
            <h3 className="font-semibold text-foreground text-sm flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-muted-foreground" /> Activity Particulars
            </h3>
            <div className="grid grid-cols-2 gap-4 text-sm bg-card p-3 rounded-lg border border-border">
              <div>
                <p className="text-[10px] text-muted-foreground uppercase tracking-wide">Target Entity Type</p>
                <p className="font-medium mt-0.5">{log.entityType || '—'}</p>
              </div>
              <div>
                <p className="text-[10px] text-muted-foreground uppercase tracking-wide">Target Entity ID</p>
                <p className="font-mono text-xs font-medium mt-0.5 truncate" title={log.entityId}>{log.entityId || '—'}</p>
              </div>
            </div>
          </div>

          {/* Executor (Performed By) */}
          <div className="space-y-3 pt-2">
            <h3 className="font-semibold text-foreground text-sm flex items-center gap-1.5">
              <Terminal className="w-4 h-4 text-muted-foreground" /> Performed By
            </h3>
            <div className="bg-card p-3 rounded-lg border border-border text-sm">
              <div className="flex justify-between items-center py-1 border-b border-border/50">
                <span className="text-muted-foreground">User / System:</span>
                <span className="font-semibold">{userDisplay.name}</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-border/50">
                <span className="text-muted-foreground">System Role:</span>
                <span className="font-semibold capitalize">{userDisplay.role.replace('_', ' ')}</span>
              </div>
              <div className="flex justify-between items-center py-1">
                <span className="text-muted-foreground">Contact/Identifier:</span>
                <span className="font-mono text-xs">{userDisplay.sub}</span>
              </div>
            </div>
          </div>

          {/* Connection Metadata */}
          <div className="space-y-3 pt-2">
            <h3 className="font-semibold text-foreground text-sm flex items-center gap-1.5">
              <Laptop className="w-4 h-4 text-muted-foreground" /> Connection Info
            </h3>
            <div className="space-y-2 text-sm bg-card p-3 rounded-lg border border-border">
              <div className="flex justify-between py-1 border-b border-border/50">
                <span className="text-muted-foreground">IP Address:</span>
                <span className="font-mono text-xs font-medium">{log.ipAddress || '127.0.0.1'}</span>
              </div>
              <div className="flex flex-col pt-1">
                <span className="text-muted-foreground text-xs">User Agent:</span>
                <span className="text-xs text-muted-foreground mt-1 break-all bg-muted/30 p-2 rounded border border-border/30 font-mono">
                  {log.userAgent || 'Mozilla/5.0 (system)'}
                </span>
              </div>
            </div>
          </div>

          {/* Failure Callout */}
          {log.status === 'failure' && log.errorMessage && (
            <div className="p-4 rounded-lg bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 text-sm">
              <p className="font-semibold text-red-800 dark:text-red-200 flex items-center gap-1.5">
                Error Logged
              </p>
              <p className="text-red-700 dark:text-red-300 mt-1 font-mono text-xs">
                {log.errorMessage}
              </p>
            </div>
          )}

          {/* Changes Logs (Diff View) */}
          {(changesBefore || changesAfter) && (
            <div className="space-y-3 pt-2">
              <h3 className="font-semibold text-foreground text-sm">Database Changes Diff</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {changesBefore && (
                  <div className="space-y-1">
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wide">State Before</p>
                    <pre className="p-3 bg-muted rounded-lg border border-border font-mono text-[10px] max-h-48 overflow-auto whitespace-pre-wrap">
                      {changesBefore}
                    </pre>
                  </div>
                )}
                {changesAfter && (
                  <div className="space-y-1">
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wide">State After</p>
                    <pre className="p-3 bg-muted rounded-lg border border-border font-mono text-[10px] max-h-48 overflow-auto whitespace-pre-wrap">
                      {changesAfter}
                    </pre>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Timestamps */}
          <div className="pt-4 border-t border-border text-xs text-muted-foreground flex justify-between items-center gap-2">
            <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> Occurred At:</span>
            <span className="font-medium text-foreground">{safeDate(log.timestamp || log.createdAt)}</span>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
