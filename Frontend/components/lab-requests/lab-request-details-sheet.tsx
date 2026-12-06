'use client'

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Badge } from '@/components/ui/badge'
import type { LabRequest } from '@/services/labRequest.service'
import { testTypeDisplayMap } from '@/services/labRequest.service'
import { format } from 'date-fns'
import { FlaskConical, AlertCircle, FileText, User } from 'lucide-react'

interface LabRequestDetailsSheetProps {
  request: LabRequest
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
  sample_collected: 'bg-yellow-100 text-yellow-800 border-yellow-300 dark:bg-yellow-900/30 dark:text-yellow-200',
  'in-progress': 'bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-900/30 dark:text-blue-200',
  completed: 'bg-green-100 text-green-800 border-green-300 dark:bg-green-900/30 dark:text-green-200',
  cancelled: 'bg-red-100 text-red-800 border-red-300 dark:bg-red-900/30 dark:text-red-200',
}

const statusLabels: Record<string, string> = {
  pending: 'Pending',
  sample_collected: 'Sample Collected',
  'in-progress': 'In Progress',
  completed: 'Completed',
  cancelled: 'Cancelled',
}

export function LabRequestDetailsSheet({ request, open, onOpenChange }: LabRequestDetailsSheetProps) {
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
      <SheetContent className="w-full sm:w-[480px] max-w-lg max-h-screen overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <FlaskConical className="w-5 h-5 text-primary" />
            Lab Request Details
          </SheetTitle>
          <SheetDescription>
            Full test specifications, status tracker, and lab technician remarks.
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-6 mt-6">
          {/* Header section */}
          <div className="flex justify-between items-start pb-4 border-b border-border">
            <div>
              <h2 className="text-xl font-bold text-foreground">{request.patientName}</h2>
              <p className="text-xs text-muted-foreground font-mono mt-0.5">
                Patient ID: <span className="font-semibold text-foreground">{request.patientId || '—'}</span>
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Location: Room {request.roomNumber || '—'} | Ward: {request.ward || '—'}
              </p>
            </div>
            <div className="flex flex-col gap-1.5 items-end">
              <Badge className={`capitalize ${statusStyles[request.status] ?? ''}`}>
                {statusLabels[request.status] ?? request.status}
              </Badge>
              <Badge className={`capitalize ${priorityStyles[request.priority] ?? ''}`}>
                {request.priority} Priority
              </Badge>
            </div>
          </div>

          {/* Test Details */}
          <div className="space-y-3">
            <h3 className="font-semibold text-foreground text-sm flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-muted-foreground" /> Test Specifications
            </h3>
            <div className="space-y-2 text-sm bg-card p-3 rounded-lg border border-border">
              <div className="flex justify-between py-1 border-b border-border/50">
                <span className="text-muted-foreground">Test Type:</span>
                <span className="font-semibold">{testTypeDisplayMap[request.testType] ?? request.testType}</span>
              </div>
              <div className="flex flex-col pt-1">
                <span className="text-muted-foreground text-xs">Description / Clinical History:</span>
                <p className="mt-1 text-sm text-foreground bg-muted/30 p-2 rounded border border-border/30 whitespace-pre-wrap">
                  {request.description || 'No additional notes provided.'}
                </p>
              </div>
            </div>
          </div>

          {/* People & Assignments */}
          <div className="space-y-3 pt-2">
            <h3 className="font-semibold text-foreground text-sm flex items-center gap-1.5">
              <User className="w-4 h-4 text-muted-foreground" /> Assignment & Staff
            </h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="bg-card p-3 rounded-lg border border-border">
                <p className="text-xs text-muted-foreground uppercase tracking-wide">Requested By (Doctor)</p>
                <p className="font-semibold mt-1">{request.requestedBy?.name || '—'}</p>
                <p className="text-xs text-muted-foreground font-mono mt-0.5">{request.requestedBy?.doctorId ? `ID: ${request.requestedBy.doctorId}` : ''}</p>
              </div>

              <div className="bg-card p-3 rounded-lg border border-border">
                <p className="text-xs text-muted-foreground uppercase tracking-wide">Assigned Lab Technician</p>
                {request.assignedLabTechnician?.name ? (
                  <>
                    <p className="font-semibold mt-1">{request.assignedLabTechnician.name}</p>
                    <p className="text-xs text-muted-foreground font-mono mt-0.5">ID: {request.assignedLabTechnician.staffId}</p>
                  </>
                ) : (
                  <p className="text-sm text-muted-foreground italic mt-1.5">Unassigned</p>
                )}
              </div>
            </div>
          </div>

          {/* Results Summary */}
          {request.status === 'completed' && (
            <div className="space-y-3 pt-2">
              <h3 className="font-semibold text-foreground text-sm flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 text-emerald-600" /> Test Report Results
              </h3>
              <div className="p-3 rounded-lg border border-emerald-200/50 bg-emerald-500/5 text-sm">
                <p className="whitespace-pre-wrap font-medium text-foreground">
                  {request.reportResult || 'Report completed. Details are stored in the laboratory registry.'}
                </p>
              </div>
            </div>
          )}

          {/* Timestamps */}
          <div className="pt-4 border-t border-border text-xs text-muted-foreground space-y-2">
            <div className="flex justify-between">
              <span>Requested At:</span>
              <span className="font-medium text-foreground">{safeDate(request.createdAt)}</span>
            </div>
            <div className="flex justify-between">
              <span>Last Synchronized:</span>
              <span className="font-medium text-foreground">{safeDate(request.updatedAt)}</span>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
