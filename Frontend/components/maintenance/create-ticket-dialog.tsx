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
import { useCreateMaintenanceTicket } from '@/hooks/useMaintenance'
import { useAuth } from '@/hooks/useAuth'
import { useToast } from '@/components/providers/toast-provider'
import { Loader2 } from 'lucide-react'
import { useEffect, useState } from 'react'

const ticketSchema = z.object({
  ticketId: z.string().min(1, 'Ticket ID is required'),
  ward: z.string().optional(),
  roomNumber: z.string().min(1, 'Room number is required'),
  issueType: z.string().min(1, 'Issue type is required'),
  description: z.string().min(1, 'Description is required'),
  priority: z.enum(['low', 'medium', 'high', 'critical']),
})

type TicketFormData = z.infer<typeof ticketSchema>

interface CreateTicketDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CreateTicketDialog({ open, onOpenChange }: CreateTicketDialogProps) {
  const { user } = useAuth()
  const createTicket = useCreateMaintenanceTicket()
  const { success, error } = useToast()

  const {
    register,
    handleSubmit,
    formState: { errors },
    control,
    setValue,
    reset,
  } = useForm<TicketFormData>({
    resolver: zodResolver(ticketSchema) as any,
    defaultValues: {
      priority: 'medium',
      issueType: 'Electrical',
    },
  })

  // Auto-generate ticket ID
  useEffect(() => {
    if (open) {
      const rand = Math.floor(1000 + Math.random() * 9000)
      setValue('ticketId', `TKT${rand}`)
    }
  }, [open, setValue])

  const onSubmit = async (data: TicketFormData) => {
    try {
      await createTicket.mutateAsync({
        ticketId: data.ticketId,
        ward: data.ward,
        roomNumber: data.roomNumber,
        issueType: data.issueType,
        description: data.description,
        priority: data.priority,
        reportedBy: {
          name: user?.name || 'Anonymous User',
          role: user?.role?.name || 'staff',
          staffId: user?.staffId || user?._id || 'unknown',
        },
      })
      success('Ticket Created', `Successfully raised maintenance ticket ${data.ticketId}.`)
      reset()
      onOpenChange(false)
    } catch (err: any) {
      error('Failed to create ticket', err?.response?.data?.message ?? 'Please try again.')
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Raise Maintenance Ticket</DialogTitle>
          <DialogDescription>
            Report facility issues or broken equipment to maintenance supervisor.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Ticket ID *</label>
              <Input placeholder="TKT1001" {...register('ticketId')} className="h-10" readOnly />
            </div>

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

          <div className="grid grid-cols-2 gap-4">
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
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Description *</label>
            <Textarea
              placeholder="Detail what is wrong (e.g. AC leaking water onto bed 2)..."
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
              onClick={() => { reset(); onOpenChange(false) }}
              disabled={createTicket.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={createTicket.isPending}
              className="gap-2"
            >
              {createTicket.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
              Create Ticket
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
