'use client'

import { useForm, Controller } from 'react-hook-form'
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
import { useUpdateMaintenanceStatus } from '@/hooks/useMaintenance'
import { useToast } from '@/components/providers/toast-provider'
import { Loader2 } from 'lucide-react'
import type { MaintenanceTicket } from '@/services/maintenance.service'
import { useEffect } from 'react'

const statusSchema = z.object({
  status: z.enum(['open', 'assigned', 'in_progress', 'resolved', 'closed']),
})

type StatusFormData = z.infer<typeof statusSchema>

interface UpdateStatusDialogProps {
  ticket: MaintenanceTicket
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function UpdateStatusDialog({ ticket, open, onOpenChange }: UpdateStatusDialogProps) {
  const updateStatus = useUpdateMaintenanceStatus()
  const { success, error } = useToast()

  const {
    handleSubmit,
    control,
    reset,
  } = useForm<StatusFormData>({
    resolver: zodResolver(statusSchema) as any,
    defaultValues: {
      status: ticket.status,
    },
  })

  useEffect(() => {
    if (ticket && open) {
      reset({
        status: ticket.status,
      })
    }
  }, [ticket, open, reset])

  const onSubmit = async (data: StatusFormData) => {
    try {
      await updateStatus.mutateAsync({
        id: ticket._id,
        status: data.status,
      })
      success('Status Updated', `Successfully updated ticket status to ${data.status.replace('_', ' ')}.`)
      onOpenChange(false)
    } catch (err: any) {
      error('Failed to update status', err?.response?.data?.message ?? 'Please try again.')
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xs">
        <DialogHeader>
          <DialogTitle>Update Ticket Status</DialogTitle>
          <DialogDescription>
            Change the current status of Ticket {ticket.ticketId}.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Select Status *</label>
            <Controller
              name="status"
              control={control}
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger className="h-10">
                    <SelectValue placeholder="Select Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="open">Open / Reported</SelectItem>
                    <SelectItem value="assigned">Assigned</SelectItem>
                    <SelectItem value="in_progress">In Progress</SelectItem>
                    <SelectItem value="resolved">Resolved</SelectItem>
                    <SelectItem value="closed">Closed</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-border">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={updateStatus.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={updateStatus.isPending}
              className="gap-2"
            >
              {updateStatus.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
              Update Status
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
