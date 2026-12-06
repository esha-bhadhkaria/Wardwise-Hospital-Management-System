'use client'

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Badge } from '@/components/ui/badge'
import type { PatientRequest } from '@/services/patientRequest.service'
import { format } from 'date-fns'

interface PatientRequestDetailsSheetProps {
  request: PatientRequest
  open: boolean
  onOpenChange: (open: boolean) => void
}

const requestTypeLabels: Record<string, string> = {
  cleaning: 'Cleaning',
  food_water: 'Food & Water',
  medicine: 'Medicine',
  wheelchair: 'Wheelchair',
  nurse_assistance: 'Nurse Assistance',
  emergency: 'Emergency',
  other: 'Other',
}

const priorityStyles: Record<string, string> = {
  normal: 'bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-900/30 dark:text-blue-200',
  medium: 'bg-yellow-100 text-yellow-800 border-yellow-300 dark:bg-yellow-900/30 dark:text-yellow-200',
  emergency: 'bg-red-100 text-red-800 border-red-300 dark:bg-red-900/30 dark:text-red-200',
}

const statusStyles: Record<string, string> = {
  pending: 'bg-gray-100 text-gray-800 border-gray-300 dark:bg-gray-800 dark:text-gray-200',
  assigned: 'bg-indigo-100 text-indigo-800 border-indigo-300 dark:bg-indigo-900/30 dark:text-indigo-200',
  'in-progress': 'bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-900/30 dark:text-blue-200',
  completed: 'bg-green-100 text-green-800 border-green-300 dark:bg-green-900/30 dark:text-green-200',
  cancelled: 'bg-red-100 text-red-800 border-red-300 dark:bg-red-900/30 dark:text-red-200',
}

export function PatientRequestDetailsSheet({ request, open, onOpenChange }: PatientRequestDetailsSheetProps) {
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
          <SheetTitle>Request Details</SheetTitle>
          <SheetDescription>
            Detailed specifications of the patient request
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-6 mt-6">
          {/* Header */}
          <div>
            <h2 className="text-xl font-bold text-foreground">
              {requestTypeLabels[request.requestType] ?? request.requestType}
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              Patient: <span className="font-semibold text-foreground">{request.patientName ?? '—'}</span>
            </p>
            <div className="flex gap-2 mt-2">
              <Badge className={`capitalize ${priorityStyles[request.priority] ?? ''}`}>
                {request.priority} Priority
              </Badge>
              <Badge className={`capitalize ${statusStyles[request.status] ?? ''}`}>
                {request.status.replace('-', ' ')}
              </Badge>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <h3 className="font-semibold text-foreground">Description</h3>
            <p className="text-sm text-muted-foreground whitespace-pre-wrap leading-relaxed">
              {request.description || 'No additional description provided.'}
            </p>
          </div>

          {/* Location & Requester */}
          <div className="space-y-4">
            <h3 className="font-semibold text-foreground">Location & Requester</h3>
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Ward</p>
                  <p className="font-medium">{request.ward || '—'}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Room Number</p>
                  <p className="font-medium font-mono">{request.roomNumber || '—'}</p>
                </div>
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wide">Requested By</p>
                <p className="font-medium capitalize">{request.requestedBy || '—'}</p>
              </div>
            </div>
          </div>

          {/* Assignment Info */}
          <div className="space-y-4 pt-4 border-t border-border">
            <h3 className="font-semibold text-foreground">Staff Assignments</h3>
            {request.assignedTo?.name ? (
              <div className="space-y-2">
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Assigned To</p>
                  <p className="font-medium">{request.assignedTo.name}</p>
                  <p className="text-xs text-muted-foreground font-mono">
                    Role: {request.assignedTo.role} | ID: {request.assignedTo.staffId}
                  </p>
                </div>
                {request.assignedAt && (
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wide">Assigned At</p>
                    <p className="font-medium text-xs">{safeDate(request.assignedAt)}</p>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">This request is currently unassigned.</p>
            )}
          </div>

          {/* Timeline info */}
          <div className="space-y-3 pt-4 border-t border-border text-xs text-muted-foreground">
            <div>
              <p>Created: {request.createdAt ? safeDate(request.createdAt) : '—'}</p>
            </div>
            {request.completedAt && (
              <div>
                <p>Completed: {safeDate(request.completedAt)}</p>
              </div>
            )}
            <div>
              <p>Last Updated: {request.updatedAt ? safeDate(request.updatedAt) : '—'}</p>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
