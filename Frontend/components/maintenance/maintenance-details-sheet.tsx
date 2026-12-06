'use client'

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Badge } from '@/components/ui/badge'
import type { MaintenanceTicket } from '@/services/maintenance.service'
import { format } from 'date-fns'

interface MaintenanceDetailsSheetProps {
  ticket: MaintenanceTicket
  open: boolean
  onOpenChange: (open: boolean) => void
}

const priorityStyles: Record<string, string> = {
  low: 'bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-900/30 dark:text-blue-200',
  medium: 'bg-yellow-100 text-yellow-800 border-yellow-300 dark:bg-yellow-900/30 dark:text-yellow-200',
  high: 'bg-orange-100 text-orange-800 border-orange-300 dark:bg-orange-900/30 dark:text-orange-200',
  critical: 'bg-red-100 text-red-800 border-red-300 dark:bg-red-900/30 dark:text-red-200',
}

const statusStyles: Record<string, string> = {
  open: 'bg-gray-100 text-gray-800 border-gray-300 dark:bg-gray-800 dark:text-gray-200',
  assigned: 'bg-indigo-100 text-indigo-800 border-indigo-300 dark:bg-indigo-900/30 dark:text-indigo-200',
  in_progress: 'bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-900/30 dark:text-blue-200',
  resolved: 'bg-green-100 text-green-800 border-green-300 dark:bg-green-900/30 dark:text-green-200',
  closed: 'bg-purple-100 text-purple-800 border-purple-300 dark:bg-purple-900/30 dark:text-purple-200',
}

export function MaintenanceDetailsSheet({ ticket, open, onOpenChange }: MaintenanceDetailsSheetProps) {
  const safeDate = (dateStr?: string) => {
    if (!dateStr) return '—'
    try {
      return format(new Date(dateStr), 'PPP p')
    } catch {
      return '—'
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:w-96 max-h-screen overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Ticket Details</SheetTitle>
          <SheetDescription>
            Detailed specifications of Maintenance Ticket {ticket.ticketId}.
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-6 mt-6">
          {/* Header metadata */}
          <div>
            <h2 className="text-xl font-bold text-foreground">
              {ticket.roomNumber ? `Room ${ticket.roomNumber}${ticket.ward ? ` (${ticket.ward})` : ''}` : '—'}
            </h2>
            <p className="text-sm text-muted-foreground mt-0.5">
              Issue Type: <span className="font-semibold text-foreground">{ticket.issueType}</span>
            </p>
            <div className="flex gap-2 mt-2">
              <Badge className={`capitalize ${priorityStyles[ticket.priority] ?? ''}`}>
                {ticket.priority} Priority
              </Badge>
              <Badge className={`capitalize ${statusStyles[ticket.status] ?? ''}`}>
                {ticket.status.replace('_', ' ')}
              </Badge>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <h3 className="font-semibold text-foreground">Description</h3>
            <p className="text-sm text-muted-foreground whitespace-pre-wrap leading-relaxed">
              {ticket.description || 'No description details provided.'}
            </p>
          </div>

          {/* Reported By & Assigned To */}
          <div className="space-y-4 pt-4 border-t border-border">
            <h3 className="font-semibold text-foreground">People & Assignment</h3>
            <div className="space-y-3">
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wide">Reported By</p>
                <p className="font-medium">{ticket.reportedBy?.name || '—'}</p>
                <p className="text-xs text-muted-foreground font-mono">
                  {ticket.reportedBy?.role && `Role: ${ticket.reportedBy.role}`} {ticket.reportedBy?.staffId && `| ID: ${ticket.reportedBy.staffId}`}
                </p>
              </div>
              
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wide">Assigned To</p>
                {ticket.assignedTo?.name ? (
                  <>
                    <p className="font-medium">{ticket.assignedTo.name}</p>
                    <p className="text-xs text-muted-foreground font-mono">
                      {ticket.assignedTo.role && `Role: ${ticket.assignedTo.role}`} {ticket.assignedTo.staffId && `| ID: ${ticket.assignedTo.staffId}`}
                    </p>
                  </>
                ) : (
                  <p className="text-sm text-muted-foreground italic">Pending Assignment</p>
                )}
              </div>
            </div>
          </div>

          {/* Timestamps & Timeline */}
          <div className="space-y-4 pt-4 border-t border-border">
            <h3 className="font-semibold text-foreground">Timeline Logs</h3>
            <div className="space-y-3 text-xs text-muted-foreground">
              <div className="flex justify-between">
                <span>Reported At:</span>
                <span className="font-medium text-foreground">{safeDate(ticket.timestamps?.createdAt ?? ticket.createdAt)}</span>
              </div>
              <div className="flex justify-between">
                <span>Work Started At:</span>
                <span className="font-medium text-foreground">{safeDate(ticket.timestamps?.startedAt)}</span>
              </div>
              <div className="flex justify-between">
                <span>Resolved At:</span>
                <span className="font-medium text-foreground">{safeDate(ticket.timestamps?.resolvedAt)}</span>
              </div>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
