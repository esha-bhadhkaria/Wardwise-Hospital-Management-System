'use client'

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Badge } from '@/components/ui/badge'
import type { Task } from '@/services/task.service'
import { format } from 'date-fns'

interface TaskDetailsSheetProps {
  task: Task
  open: boolean
  onOpenChange: (open: boolean) => void
}

const priorityStyles: Record<string, string> = {
  normal: 'bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-900/30 dark:text-blue-200',
  medium: 'bg-yellow-100 text-yellow-800 border-yellow-300 dark:bg-yellow-900/30 dark:text-yellow-200',
  emergency: 'bg-red-100 text-red-800 border-red-300 dark:bg-red-900/30 dark:text-red-200',
}

const statusStyles: Record<string, string> = {
  pending: 'bg-gray-100 text-gray-800 border-gray-300 dark:bg-gray-800 dark:text-gray-200',
  'in-progress': 'bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-900/30 dark:text-blue-200',
  completed: 'bg-green-100 text-green-800 border-green-300 dark:bg-green-900/30 dark:text-green-200',
  cancelled: 'bg-red-100 text-red-800 border-red-300 dark:bg-red-900/30 dark:text-red-200',
}

export function TaskDetailsSheet({ task, open, onOpenChange }: TaskDetailsSheetProps) {
  const safeDate = (dateStr: string) => {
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
          <SheetTitle>Task Details</SheetTitle>
          <SheetDescription>
            Detailed information about the task
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-6 mt-6">
          {/* Header Info */}
          <div>
            <h2 className="text-xl font-bold text-foreground">{task.taskTitle}</h2>
            <div className="flex gap-2 mt-2">
              <Badge className={`capitalize ${priorityStyles[task.priority] ?? ''}`}>
                {task.priority} Priority
              </Badge>
              <Badge className={`capitalize ${statusStyles[task.status] ?? ''}`}>
                {task.status.replace('-', ' ')}
              </Badge>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <h3 className="font-semibold text-foreground">Description</h3>
            <p className="text-sm text-muted-foreground whitespace-pre-wrap leading-relaxed">
              {task.description || 'No description provided.'}
            </p>
          </div>

          {/* Location & Patient */}
          <div className="space-y-4">
            <h3 className="font-semibold text-foreground">Location & Patient</h3>
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Ward</p>
                  <p className="font-medium">{task.ward || '—'}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Room Number</p>
                  <p className="font-medium font-mono">{task.roomNumber || '—'}</p>
                </div>
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wide">Patient Name</p>
                <p className="font-medium">{task.patientName || '—'}</p>
              </div>
            </div>
          </div>

          {/* Assignment details */}
          <div className="space-y-4 pt-4 border-t border-border">
            <h3 className="font-semibold text-foreground">Staff Assignments</h3>
            <div className="space-y-3">
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wide">Assigned To</p>
                <p className="font-medium">{task.assignedTo?.name || '—'}</p>
                <p className="text-xs text-muted-foreground font-mono">
                  {task.assignedTo?.role && `Role: ${task.assignedTo.role}`} {task.assignedTo?.staffId && `| ID: ${task.assignedTo.staffId}`}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wide">Assigned By</p>
                <p className="font-medium">{task.assignedBy?.name || '—'}</p>
                <p className="text-xs text-muted-foreground font-mono">
                  {task.assignedBy?.role && `Role: ${task.assignedBy.role}`} {task.assignedBy?.staffId && `| ID: ${task.assignedBy.staffId}`}
                </p>
              </div>
            </div>
          </div>

          {/* Timeline details */}
          <div className="space-y-3 pt-4 border-t border-border text-xs text-muted-foreground">
            <div>
              <p>Created: {task.createdAt ? safeDate(task.createdAt) : '—'}</p>
            </div>
            <div>
              <p>Last Updated: {task.updatedAt ? safeDate(task.updatedAt) : '—'}</p>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
