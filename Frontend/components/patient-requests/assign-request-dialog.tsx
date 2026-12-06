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
import { Input } from '@/components/ui/input'
import { useAssignPatientRequest } from '@/hooks/usePatientRequest'
import { Loader2 } from 'lucide-react'
import type { PatientRequest } from '@/services/patientRequest.service'

const assignSchema = z.object({
  staffName: z.string().min(1, 'Staff name is required'),
  staffId: z.string().min(1, 'Staff ID is required'),
})

type AssignFormData = z.infer<typeof assignSchema>

interface AssignRequestDialogProps {
  request: PatientRequest
  open: boolean
  onOpenChange: (open: boolean) => void
}

const requestTypeRoles = {
  cleaning: 'Cleaner',
  food_water: 'Cook',
  medicine: 'Nurse',
  wheelchair: 'Nurse',
  nurse_assistance: 'Nurse',
  emergency: 'Supervisor',
}

export function AssignRequestDialog({ request, open, onOpenChange }: AssignRequestDialogProps) {
  const assignRequest = useAssignPatientRequest()
  const [error, setError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<AssignFormData>({
    resolver: zodResolver(assignSchema),
    defaultValues: {
      staffName: request.assignedTo?.name || '',
      staffId: request.assignedTo?.staffId || '',
    },
  })

  const onSubmit = async (data: AssignFormData) => {
    setError(null)
    try {
      const suggestedRole = requestTypeRoles[request.requestType as keyof typeof requestTypeRoles] || 'Staff'

      await assignRequest.mutateAsync({
        id: request._id,
        assignedTo: {
          name: data.staffName,
          staffId: data.staffId,
          role: suggestedRole.toLowerCase(),
        },
      })

      reset()
      onOpenChange(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to assign request')
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Assign Request</DialogTitle>
          <DialogDescription>
            Assign this {request.requestType} request to staff
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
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
                <p><span className="font-medium">Room:</span> {request.roomNumber}</p>
                <p><span className="font-medium">Type:</span> {request.requestType}</p>
                <p><span className="font-medium">Priority:</span> {request.priority}</p>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">
                Staff Name
              </label>
              <Input
                placeholder="Enter staff name"
                {...register('staffName')}
                className="h-10"
              />
              {errors.staffName && (
                <p className="text-xs text-red-600 dark:text-red-400 mt-1">
                  {errors.staffName.message}
                </p>
              )}
            </div>

            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">
                Staff ID
              </label>
              <Input
                placeholder="Enter staff ID"
                {...register('staffId')}
                className="h-10"
              />
              {errors.staffId && (
                <p className="text-xs text-red-600 dark:text-red-400 mt-1">
                  {errors.staffId.message}
                </p>
              )}
            </div>

            <div className="p-3 bg-primary/5 border border-primary/20 rounded-lg">
              <p className="text-xs text-muted-foreground">
                <span className="font-medium">Suggested Role:</span>{' '}
                {requestTypeRoles[request.requestType as keyof typeof requestTypeRoles]}
              </p>
            </div>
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
              type="submit"
              disabled={assignRequest.isPending}
              className="gap-2"
            >
              {assignRequest.isPending && (
                <Loader2 className="w-4 h-4 animate-spin" />
              )}
              Assign Request
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
