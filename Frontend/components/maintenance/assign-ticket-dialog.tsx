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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useAssignMaintenanceTicket } from '@/hooks/useMaintenance'
import { useToast } from '@/components/providers/toast-provider'
import { Loader2 } from 'lucide-react'
import type { MaintenanceTicket } from '@/services/maintenance.service'

const assignSchema = z.object({
  staffName: z.string().min(1, 'Staff name is required'),
  staffId: z.string().min(1, 'Staff ID is required'),
  role: z.string().min(1, 'Role is required'),
})

type AssignFormData = z.infer<typeof assignSchema>

interface AssignTicketDialogProps {
  ticket: MaintenanceTicket
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function AssignTicketDialog({ ticket, open, onOpenChange }: AssignTicketDialogProps) {
  const assignTicket = useAssignMaintenanceTicket()
  const { success, error } = useToast()

  const {
    register,
    handleSubmit,
    formState: { errors },
    control,
    reset,
  } = useForm<AssignFormData>({
    resolver: zodResolver(assignSchema) as any,
    defaultValues: {
      role: 'electrician',
    },
  })

  const onSubmit = async (data: AssignFormData) => {
    try {
      await assignTicket.mutateAsync({
        id: ticket._id,
        assignedTo: {
          name: data.staffName,
          staffId: data.staffId,
          role: data.role,
        },
      })
      success('Ticket Assigned', `Ticket ${ticket.ticketId} has been successfully assigned to ${data.staffName}.`)
      reset()
      onOpenChange(false)
    } catch (err: any) {
      error('Failed to assign ticket', err?.response?.data?.message ?? 'Please try again.')
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Assign Ticket {ticket.ticketId}</DialogTitle>
          <DialogDescription>
            Assign this ticket to a technician or maintenance staff.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Staff Name *</label>
            <Input placeholder="e.g., Harshit Karir" {...register('staffName')} className="h-10" />
            {errors.staffName && (
              <p className="text-xs text-red-600 dark:text-red-400">{errors.staffName.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Staff ID *</label>
            <Input placeholder="e.g., EMP101" {...register('staffId')} className="h-10" />
            {errors.staffId && (
              <p className="text-xs text-red-600 dark:text-red-400">{errors.staffId.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Role *</label>
            <Controller
              name="role"
              control={control}
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger className="h-10">
                    <SelectValue placeholder="Select Staff Role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="electrician">Electrician</SelectItem>
                    <SelectItem value="plumber">Plumber</SelectItem>
                    <SelectItem value="hvac_tech">HVAC Technician</SelectItem>
                    <SelectItem value="cleaner">Cleaner</SelectItem>
                    <SelectItem value="it_support">IT Support</SelectItem>
                    <SelectItem value="biomedical_tech">Biomedical Engineer</SelectItem>
                    <SelectItem value="other">Other Technician</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-border">
            <Button
              type="button"
              variant="outline"
              onClick={() => { reset(); onOpenChange(false) }}
              disabled={assignTicket.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={assignTicket.isPending}
              className="gap-2"
            >
              {assignTicket.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
              Assign Staff
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
