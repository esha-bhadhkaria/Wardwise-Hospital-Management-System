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
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useUpdateMaintenanceTicket } from '@/hooks/useMaintenance'
import { useToast } from '@/components/providers/toast-provider'
import { Loader2 } from 'lucide-react'
import type { MaintenanceTicket } from '@/services/maintenance.service'
import { useEffect } from 'react'

const ticketSchema = z.object({
  ward: z.string().optional(),
  roomNumber: z.string().min(1, 'Room number is required'),
  issueType: z.string().min(1, 'Issue type is required'),
  description: z.string().min(1, 'Description is required'),
  priority: z.enum(['low', 'medium', 'high', 'critical']),
})

type TicketFormData = z.infer<typeof ticketSchema>

interface EditTicketDialogProps {
  ticket: MaintenanceTicket
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function EditTicketDialog({ ticket, open, onOpenChange }: EditTicketDialogProps) {
  const updateTicket = useUpdateMaintenanceTicket()
  const { success, error } = useToast()

  const {
    register,
    handleSubmit,
    formState: { errors },
    control,
    reset,
  } = useForm<TicketFormData>({
    resolver: zodResolver(ticketSchema) as any,
    defaultValues: {
      ward: ticket.ward || '',
      roomNumber: ticket.roomNumber,
      issueType: ticket.issueType,
      description: ticket.description,
      priority: ticket.priority,
    },
  })

  useEffect(() => {
    if (ticket && open) {
      reset({
        ward: ticket.ward || '',
        roomNumber: ticket.roomNumber,
        issueType: ticket.issueType,
        description: ticket.description,
        priority: ticket.priority,
      })
    }
  }, [ticket, open, reset])

  const onSubmit = async (data: TicketFormData) => {
    try {
      await updateTicket.mutateAsync({
        id: ticket._id,
        ticket: {
          ward: data.ward,
          roomNumber: data.roomNumber,
          issueType: data.issueType,
          description: data.description,
          priority: data.priority,
        },
      })
      success('Ticket Updated', `Successfully updated maintenance ticket ${ticket.ticketId}.`)
      onOpenChange(false)
    } catch (err: any) {
      error('Failed to update ticket', err?.response?.data?.message ?? 'Please try again.')
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Ticket {ticket.ticketId}</DialogTitle>
          <DialogDescription>
            Modify ticket specifications or description details.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Ward</label>
              <Input placeholder="e.g., ICU" {...register('ward')} className="h-10" />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Room Number *</label>
              <Input placeholder="e.g., 101" {...register('roomNumber')} className="h-10" />
              {errors.roomNumber && (
                <p className="text-xs text-red-600 dark:text-red-400">{errors.roomNumber.message}</p>
              )}
            </div>
          </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Issue Type *</label>
              <Controller
                name="issueType"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className="h-10">
                      <SelectValue placeholder="Select Issue Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Electrical">Electrical</SelectItem>
                      <SelectItem value="Plumbing">Plumbing</SelectItem>
                      <SelectItem value="HVAC">HVAC / AC</SelectItem>
                      <SelectItem value="Medical Device">Medical Device</SelectItem>
                      <SelectItem value="Structural">Structural</SelectItem>
                      <SelectItem value="Cleaning">Cleaning</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Priority *</label>
            <Controller
              name="priority"
              control={control}
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger className="h-10">
                    <SelectValue placeholder="Select Priority" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="critical">Critical</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Description *</label>
            <Textarea
              placeholder="Detail what is wrong..."
              {...register('description')}
              className="min-h-24"
            />
            {errors.description && (
              <p className="text-xs text-red-600 dark:text-red-400">{errors.description.message}</p>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-border">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={updateTicket.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={updateTicket.isPending}
              className="gap-2"
            >
              {updateTicket.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
              Save Changes
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
