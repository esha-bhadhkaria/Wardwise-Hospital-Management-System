'use client'

import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { MoreHorizontal, UserCheck, Trash2, CheckCircle2, Inbox, Eye } from 'lucide-react'
import type { PatientRequest } from '@/services/patientRequest.service'
import { useDeletePatientRequest, useCompletePatientRequest } from '@/hooks/usePatientRequest'
import { useState } from 'react'
import { AssignRequestDialog } from './assign-request-dialog'
import { PatientRequestDetailsSheet } from './patient-request-details-sheet'
import { DeleteConfirmationDialog } from '@/components/ui/delete-confirmation-dialog'
import { TableSkeleton } from '@/components/ui/loading-skeleton'
import { EmptyState } from '@/components/ui/empty-state'
import { useToast } from '@/components/providers/toast-provider'
import { format } from 'date-fns'

interface PatientRequestsTableProps {
  requests: PatientRequest[]
  isLoading?: boolean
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
  normal: 'bg-blue-100 text-blue-800 border-blue-300',
  medium: 'bg-yellow-100 text-yellow-800 border-yellow-300',
  emergency: 'bg-red-100 text-red-800 border-red-300',
}

const statusStyles: Record<string, string> = {
  pending: 'bg-gray-100 text-gray-800 border-gray-300',
  assigned: 'bg-accent/20 text-accent border-accent/30',
  'in-progress': 'bg-blue-100 text-blue-800 border-blue-300',
  completed: 'bg-primary/20 text-primary border-primary/30',
  cancelled: 'bg-red-100 text-red-800 border-red-300',
}

export function PatientRequestsTable({ requests, isLoading }: PatientRequestsTableProps) {
  const deleteRequest = useDeletePatientRequest()
  const completeRequest = useCompletePatientRequest()
  const { success, error } = useToast()
  const [assigningRequest, setAssigningRequest] = useState<PatientRequest | null>(null)
  const [viewingRequest, setViewingRequest] = useState<PatientRequest | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const handleDelete = () => {
    if (!deletingId) return
    deleteRequest.mutate(deletingId, {
      onSuccess: () => {
        success('Request deleted')
        setDeletingId(null)
      },
      onError: (err: any) => {
        error('Failed to delete', err?.response?.data?.message)
        setDeletingId(null)
      },
    })
  }

  const handleComplete = (id: string) => {
    completeRequest.mutate(id, {
      onSuccess: () => success('Request marked as completed'),
      onError: (err: any) => error('Failed to complete request', err?.response?.data?.message),
    })
  }

  if (isLoading) return <TableSkeleton rows={5} cols={8} />

  if (!requests || requests.length === 0) {
    return (
      <EmptyState
        icon={Inbox}
        title="No patient requests found"
        description="Try adjusting your filters or create a new request."
      />
    )
  }

  return (
    <>
      <div className="rounded-lg border border-border overflow-x-auto w-full">
        <Table>
          <TableHeader>
            <TableRow className="bg-card/50">
              <TableHead>Patient</TableHead>
              <TableHead>Room / Ward</TableHead>
              <TableHead>Request Type</TableHead>
              <TableHead>Requested By</TableHead>
              <TableHead>Priority</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Assigned To</TableHead>
              <TableHead>Assigned At</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {requests.map((request) => (
              <TableRow key={request._id} className="hover:bg-muted/50">
                <TableCell>
                  <p className="font-medium">{request.patientName ?? '—'}</p>
                </TableCell>
                <TableCell>
                  <div>
                    <p className="text-sm">{request.roomNumber ?? '—'}</p>
                    <p className="text-xs text-muted-foreground">{request.ward ?? ''}</p>
                  </div>
                </TableCell>
                <TableCell className="text-sm">
                  <div>
                    <span className="font-medium">
                      {requestTypeLabels[request.requestType] ?? request.requestType}
                    </span>
                    {request.requestType === 'other' && request.description && (
                      <p className="text-xs text-muted-foreground mt-0.5 max-w-[200px] truncate" title={request.description}>
                        {request.description}
                      </p>
                    )}
                  </div>
                </TableCell>
                <TableCell className="text-sm capitalize">
                  {request.requestedBy ?? '—'}
                </TableCell>
                <TableCell>
                  <Badge
                    className={`capitalize ${priorityStyles[request.priority] ?? ''}`}
                  >
                    {request.priority}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge
                    className={`capitalize ${statusStyles[request.status] ?? ''}`}
                  >
                    {request.status}
                  </Badge>
                </TableCell>
                <TableCell>
                  {request.assignedTo?.name ? (
                    <div className="text-sm">
                      <p className="font-medium">{request.assignedTo.name}</p>
                      <p className="text-xs text-muted-foreground">{request.assignedTo.role ?? ''}</p>
                    </div>
                  ) : (
                    <span className="text-xs text-muted-foreground">Unassigned</span>
                  )}
                </TableCell>
                <TableCell className="text-xs text-muted-foreground">
                  {request.assignedAt ? format(new Date(request.assignedAt), 'MMM dd, HH:mm') : '—'}
                </TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm">
                        <MoreHorizontal className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        onClick={() => setViewingRequest(request)}
                        className="flex items-center gap-2"
                      >
                        <Eye className="w-4 h-4" />
                        Show Full Detail
                      </DropdownMenuItem>
                      {request.status !== 'assigned' && request.status !== 'completed' && (
                        <DropdownMenuItem
                          onClick={() => setAssigningRequest(request)}
                          className="flex items-center gap-2"
                        >
                          <UserCheck className="w-4 h-4" />
                          Assign
                        </DropdownMenuItem>
                      )}
                      {request.status !== 'completed' && (
                        <DropdownMenuItem
                          onClick={() => handleComplete(request._id)}
                          className="flex items-center gap-2 text-primary"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          Mark Complete
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuItem
                        onClick={() => setDeletingId(request._id)}
                        className="flex items-center gap-2 text-red-600 dark:text-red-400"
                      >
                        <Trash2 className="w-4 h-4" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {assigningRequest && (
        <AssignRequestDialog
          request={assigningRequest}
          open={!!assigningRequest}
          onOpenChange={(open) => !open && setAssigningRequest(null)}
        />
      )}

      {viewingRequest && (
        <PatientRequestDetailsSheet
          request={viewingRequest}
          open={!!viewingRequest}
          onOpenChange={(open) => !open && setViewingRequest(null)}
        />
      )}

      <DeleteConfirmationDialog
        open={!!deletingId}
        onOpenChange={(open) => !open && setDeletingId(null)}
        onConfirm={handleDelete}
        title="Delete Request"
        description="Are you sure you want to delete this patient request?"
        isLoading={deleteRequest.isPending}
      />
    </>
  )
}
