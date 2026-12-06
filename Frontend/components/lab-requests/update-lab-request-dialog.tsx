'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useUpdateLabRequest } from '@/hooks/useLabRequest'
import { Loader2 } from 'lucide-react'
import type { LabRequest } from '@/services/labRequest.service'

const updateSchema = z.object({
  status: z.enum(['pending', 'sample_collected', 'in-progress', 'completed', 'cancelled']),
})

type UpdateFormData = z.infer<typeof updateSchema>

interface UpdateLabRequestDialogProps {
  request: LabRequest
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function UpdateLabRequestDialog({ request, open, onOpenChange }: UpdateLabRequestDialogProps) {
  const updateRequest = useUpdateLabRequest()
  const [error, setError] = useState<string | null>(null)
  const [selectedStatus, setSelectedStatus] = useState<LabRequest['status']>(request.status)

  const handleStatusChange = (value: string) => {
    setSelectedStatus(value as LabRequest['status'])
  }

  const handleSubmit = async () => {
    setError(null)
    try {
      await updateRequest.mutateAsync({
        id: request._id,
        request: {
          status: selectedStatus,
        },
      })
      onOpenChange(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update lab request')
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Update Lab Request Status</DialogTitle>
          <DialogDescription>
            Update the status of the lab test request
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {error && (
            <div className="p-4 rounded-lg bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800">
              <p className="text-sm text-red-800 dark:text-red-200">{error}</p>
            </div>
          )}

          <div className="space-y-4 p-4 bg-card/50 rounded-lg border border-border">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Request Details</p>
              <div className="space-y-2 text-sm">
                <p><span className="font-medium">Patient:</span> {request.patientName}</p>
                <p><span className="font-medium">Test Type:</span> {request.testType}</p>
                <p><span className="font-medium">Current Status:</span> {request.status.replace('-', ' ')}</p>
              </div>
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-foreground mb-2 block">
              New Status
            </label>
            <Select value={selectedStatus} onValueChange={handleStatusChange}>
              <SelectTrigger className="h-10">
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="sample_collected">Sample Collected</SelectItem>
                <SelectItem value="in-progress">In Progress</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={updateRequest.isPending}
              className="gap-2"
            >
              {updateRequest.isPending && (
                <Loader2 className="w-4 h-4 animate-spin" />
              )}
              Update Status
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
