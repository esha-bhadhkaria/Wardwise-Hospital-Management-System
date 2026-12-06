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
import { MoreHorizontal, Edit2, Trash2, FlaskConical, Eye } from 'lucide-react'
import type { LabRequest } from '@/services/labRequest.service'
import { testTypeDisplayMap } from '@/services/labRequest.service'
import { useDeleteLabRequest } from '@/hooks/useLabRequest'
import { useState } from 'react'
import { UpdateLabRequestDialog } from './update-lab-request-dialog'
import { LabRequestDetailsSheet } from './lab-request-details-sheet'
import { DeleteConfirmationDialog } from '@/components/ui/delete-confirmation-dialog'
import { TableSkeleton } from '@/components/ui/loading-skeleton'
import { EmptyState } from '@/components/ui/empty-state'
import { useToast } from '@/components/providers/toast-provider'
import { format } from 'date-fns'
import { useAuth } from '@/hooks/useAuth'

interface LabRequestsTableProps {
  requests: LabRequest[]
  isLoading?: boolean
}

const priorityStyles: Record<string, string> = {
  normal: 'bg-blue-100 text-blue-800 border-blue-300',
  medium: 'bg-yellow-100 text-yellow-800 border-yellow-300',
  emergency: 'bg-red-100 text-red-800 border-red-300',
}

const statusStyles: Record<string, string> = {
  pending: 'bg-gray-100 text-gray-800 border-gray-300',
  sample_collected: 'bg-yellow-100 text-yellow-800 border-yellow-300',
  'in-progress': 'bg-accent/20 text-accent border-accent/30',
  completed: 'bg-primary/20 text-primary border-primary/30',
  cancelled: 'bg-red-100 text-red-800 border-red-300',
}

const statusLabels: Record<string, string> = {
  pending: 'Pending',
  sample_collected: 'Sample Collected',
  'in-progress': 'In Progress',
  completed: 'Completed',
  cancelled: 'Cancelled',
}

export function LabRequestsTable({ requests, isLoading }: LabRequestsTableProps) {
  const deleteRequest = useDeleteLabRequest()
  const { success, error } = useToast()
  const { user } = useAuth()
  const [updatingRequest, setUpdatingRequest] = useState<LabRequest | null>(null)
  const [viewingRequest, setViewingRequest] = useState<LabRequest | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const isNurse = user?.role?.name === 'nurse'

  const handleDelete = () => {
    if (!deletingId) return
    deleteRequest.mutate(deletingId, {
      onSuccess: () => {
        success('Lab request deleted')
        setDeletingId(null)
      },
      onError: (err: any) => {
        error('Failed to delete', err?.response?.data?.message)
        setDeletingId(null)
      },
    })
  }

  if (isLoading) return <TableSkeleton rows={5} cols={7} />

  if (!requests || requests.length === 0) {
    return (
      <EmptyState
        icon={FlaskConical}
        title="No lab requests found"
        description="Try adjusting your filters or create a new lab request."
      />
    )
  }

  return (
    <>
      <div className="rounded-lg border border-border overflow-x-auto w-full">
        <Table>
          <TableHeader>
            <TableRow className="bg-card/50">
              <TableHead>Patient Name</TableHead>
              <TableHead>Patient ID</TableHead>
              <TableHead>Room / Ward</TableHead>
              <TableHead>Requested By</TableHead>
              <TableHead>Test Type</TableHead>
              <TableHead>Priority</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Created At</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {requests.map((request) => (
              <TableRow key={request._id} className="hover:bg-muted/50">
                <TableCell>
                  <p className="font-medium">{request.patientName ?? '—'}</p>
                </TableCell>

                <TableCell className="font-mono text-sm text-muted-foreground">
                  {request.patientId ?? '—'}
                </TableCell>

                <TableCell>
                  <div>
                    <p className="text-sm">{request.roomNumber ?? '—'}</p>
                    <p className="text-xs text-muted-foreground">{request.ward ?? ''}</p>
                  </div>
                </TableCell>

                <TableCell className="text-sm">
                  {request.requestedBy?.name ?? '—'}
                </TableCell>

                <TableCell className="font-medium text-sm">
                  {testTypeDisplayMap[request.testType] ?? request.testType}
                </TableCell>

                <TableCell>
                  <Badge className={`capitalize ${priorityStyles[request.priority] ?? ''}`}>
                    {request.priority}
                  </Badge>
                </TableCell>

                <TableCell>
                  <Badge className={`capitalize ${statusStyles[request.status] ?? ''}`}>
                    {statusLabels[request.status] ?? request.status}
                  </Badge>
                </TableCell>

                <TableCell className="text-sm text-muted-foreground">
                  {format(new Date(request.createdAt), 'MMM dd, yyyy')}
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
                        className="flex items-center gap-2 cursor-pointer"
                      >
                        <Eye className="w-4 h-4" />
                        Show Full Detail
                      </DropdownMenuItem>

                      {!isNurse && (
                        <>
                          <DropdownMenuItem
                            onClick={() => setUpdatingRequest(request)}
                            className="flex items-center gap-2"
                          >
                            <Edit2 className="w-4 h-4" />
                            Update Status
                          </DropdownMenuItem>

                          <DropdownMenuItem
                            onClick={() => setDeletingId(request._id)}
                            className="flex items-center gap-2 text-red-600 dark:text-red-400"
                          >
                            <Trash2 className="w-4 h-4" />
                            Delete
                          </DropdownMenuItem>
                        </>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {updatingRequest && (
        <UpdateLabRequestDialog
          request={updatingRequest}
          open={!!updatingRequest}
          onOpenChange={(open) => !open && setUpdatingRequest(null)}
        />
      )}

      {viewingRequest && (
        <LabRequestDetailsSheet
          request={viewingRequest}
          open={!!viewingRequest}
          onOpenChange={(open) => !open && setViewingRequest(null)}
        />
      )}

      <DeleteConfirmationDialog
        open={!!deletingId}
        onOpenChange={(open) => !open && setDeletingId(null)}
        onConfirm={handleDelete}
        title="Delete Lab Request"
        description="Are you sure you want to delete this lab request?"
        isLoading={deleteRequest.isPending}
      />
    </>
  )
}