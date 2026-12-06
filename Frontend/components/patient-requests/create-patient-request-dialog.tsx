'use client'

import { useEffect } from 'react'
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
import { Textarea } from '@/components/ui/textarea'
import { useCreatePatientRequest } from '@/hooks/usePatientRequest'
import { useToast } from '@/components/providers/toast-provider'
import { Loader2 } from 'lucide-react'
import { patientService } from '@/services/patient.service'

const requestSchema = z.object({
  patientId: z.string().optional(),
  patientName: z.string().min(1, 'Patient name is required'),
  roomNumber: z.string().min(1, 'Room number is required'),
  ward: z.string().min(1, 'Ward is required'),
  requestType: z.enum(['nurse_assistance', 'emergency', 'cleaning', 'food_water', 'wheelchair', 'medicine', 'other']),
  requestedBy: z.enum(['patient', 'doctor', 'nurse', 'family', 'staff']),
  priority: z.enum(['normal', 'medium', 'emergency']),
  description: z.string().optional(),
}).refine((data) => {
  if (data.requestType === 'other' && (!data.description || data.description.trim() === '')) {
    return false
  }
  return true
}, {
  message: "Description is required for 'Other' request type",
  path: ['description'],
})

type RequestFormData = z.infer<typeof requestSchema>

interface CreatePatientRequestDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CreatePatientRequestDialog({ open, onOpenChange }: CreatePatientRequestDialogProps) {
  const createRequest = useCreatePatientRequest()
  const { success, error } = useToast()

  const {
    register,
    handleSubmit,
    formState: { errors },
    control,
    reset,
    watch,
    setValue,
  } = useForm<RequestFormData>({
    resolver: zodResolver(requestSchema),
    defaultValues: {
      priority: 'normal',
      requestType: 'nurse_assistance',
      requestedBy: 'patient',
      patientId: '',
    },
  })

  const requestType = watch('requestType')
  const patientId = watch('patientId')

  useEffect(() => {
    if (!patientId || patientId.trim().length < 3) return
    const timer = setTimeout(async () => {
      try {
        const res = await patientService.lookupPatient(patientId.trim())
        if (res.success && res.data) {
          setValue('patientName', res.data.name)
          setValue('roomNumber', res.data.roomNumber)
          setValue('ward', res.data.ward)
        }
      } catch (err) {
        // Patient not found
      }
    }, 500)
    return () => clearTimeout(timer)
  }, [patientId, setValue])

  const onSubmit = async (data: RequestFormData) => {
    try {
      await createRequest.mutateAsync({
        patientId: data.patientId || undefined,
        patientName: data.patientName,
        roomNumber: data.roomNumber,
        ward: data.ward,
        requestType: data.requestType,
        requestedBy: data.requestedBy,
        priority: data.priority,
        description: data.description || undefined,
      })
      success('Request created', 'Patient request has been created successfully.')
      reset()
      onOpenChange(false)
    } catch (err: any) {
      error('Failed to create request', err?.response?.data?.message ?? 'Please try again.')
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Create New Request</DialogTitle>
          <DialogDescription>
            Create a new patient request
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Patient ID & Name */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Patient ID (Optional)</label>
              <Input
                placeholder="e.g., PAT1001"
                {...register('patientId')}
                className="h-10"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Patient Name</label>
              <Input
                placeholder="e.g., John Doe"
                {...register('patientName')}
                readOnly={!!patientId}
                className={patientId ? "h-10 bg-muted cursor-not-allowed" : "h-10"}
              />
              {errors.patientName && (
                <p className="text-xs text-red-600 dark:text-red-400">{errors.patientName.message}</p>
              )}
            </div>
          </div>

          {/* Room & Ward */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Room Number</label>
              <Input
                placeholder="e.g., A101"
                {...register('roomNumber')}
                readOnly={!!patientId}
                className={patientId ? "h-10 bg-muted cursor-not-allowed" : "h-10"}
              />
              {errors.roomNumber && (
                <p className="text-xs text-red-600 dark:text-red-400">{errors.roomNumber.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Ward</label>
              <Input
                placeholder="e.g., ICU"
                {...register('ward')}
                readOnly={!!patientId}
                className={patientId ? "h-10 bg-muted cursor-not-allowed" : "h-10"}
              />
              {errors.ward && (
                <p className="text-xs text-red-600 dark:text-red-400">{errors.ward.message}</p>
              )}
            </div>
          </div>

          {/* Request Type */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Request Type</label>
            <Controller
              name="requestType"
              control={control}
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger className="h-10">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="nurse_assistance">Nurse Assistance</SelectItem>
                    <SelectItem value="emergency">Emergency</SelectItem>
                    <SelectItem value="cleaning">Cleaning</SelectItem>
                    <SelectItem value="food_water">Food & Water</SelectItem>
                    <SelectItem value="wheelchair">Wheelchair</SelectItem>
                    <SelectItem value="medicine">Medicine</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          {/* Requested By & Priority */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Requested By</label>
              <Controller
                name="requestedBy"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className="h-10">
                      <SelectValue placeholder="Select requester" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="patient">Patient</SelectItem>
                      <SelectItem value="doctor">Doctor</SelectItem>
                      <SelectItem value="nurse">Nurse</SelectItem>
                      <SelectItem value="family">Family</SelectItem>
                      <SelectItem value="staff">Staff</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Priority</label>
              <Controller
                name="priority"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className="h-10">
                      <SelectValue placeholder="Select priority" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="normal">Normal</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="emergency">Emergency</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">
              Description {requestType === 'other' ? <span className="text-red-500">*</span> : '(Optional)'}
            </label>
            <Textarea
              placeholder={requestType === 'other' ? "Please specify details for other request type..." : "Additional details..."}
              {...register('description')}
              className="min-h-20"
            />
            {errors.description && (
              <p className="text-xs text-red-600 dark:text-red-400 mt-1">{errors.description.message}</p>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-border">
            <Button
              type="button"
              variant="outline"
              onClick={() => { reset(); onOpenChange(false) }}
              disabled={createRequest.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={createRequest.isPending}
              className="gap-2"
            >
              {createRequest.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
              Create Request
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
