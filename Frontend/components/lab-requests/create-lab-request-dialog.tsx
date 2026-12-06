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
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useCreateLabRequest } from '@/hooks/useLabRequest'
import { useAuth } from '@/hooks/useAuth'
import { useToast } from '@/components/providers/toast-provider'
import { Loader2 } from 'lucide-react'
import type { TestType } from '@/services/labRequest.service'
import { patientService } from '@/services/patient.service'

const requestSchema = z.object({
  patientId: z.string().min(1, 'Patient ID is required'),
  patientName: z.string().min(1, 'Patient name is required'),
  roomNumber: z.string().min(1, 'Room number is required'),
  ward: z.string().min(1, 'Ward is required'),
  testType: z.enum(['blood_test', 'urine_test', 'xray', 'ct_scan', 'mri', 'ecg', 'covid_test', 'other']),
  priority: z.enum(['normal', 'medium', 'emergency']),
  description: z.string().optional(),
})

type RequestFormData = z.infer<typeof requestSchema>

interface CreateLabRequestDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CreateLabRequestDialog({ open, onOpenChange }: CreateLabRequestDialogProps) {
  const createRequest = useCreateLabRequest()
  const { user } = useAuth()
  const { success, error } = useToast()

  const {
    register,
    handleSubmit,
    formState: { errors },
    control,
    reset,
    setValue,
    watch,
  } = useForm<RequestFormData>({
    resolver: zodResolver(requestSchema),
    defaultValues: {
      priority: 'normal',
      testType: 'blood_test',
    },
  })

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
        // Patient not found - ignore to allow typing or retry
      }
    }, 500)
    return () => clearTimeout(timer)
  }, [patientId, setValue])

  const onSubmit = async (data: RequestFormData) => {
    try {
      await createRequest.mutateAsync({
        patientId: data.patientId,
        patientName: data.patientName,
        roomNumber: data.roomNumber,
        ward: data.ward,
        testType: data.testType as TestType,
        priority: data.priority,
        description: data.description || undefined,
        requestedBy: {
          doctorId: user?.staffId,
          name: user?.name,
        },
      })
      success('Lab request created', 'Laboratory test request submitted successfully.')
      reset()
      onOpenChange(false)
    } catch (err: any) {
      error('Failed to create lab request', err?.response?.data?.message ?? 'Please try again.')
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Create New Lab Request</DialogTitle>
          <DialogDescription>
            Create a new laboratory test request for a patient
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Patient Info */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Patient ID</label>
              <Input
                placeholder="e.g., PAT1001"
                {...register('patientId')}
                className="h-10"
              />
              {errors.patientId && (
                <p className="text-xs text-red-600 dark:text-red-400">{errors.patientId.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Patient Name</label>
              <Input
                placeholder="Lookup result..."
                {...register('patientName')}
                readOnly
                className="h-10 bg-muted cursor-not-allowed"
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
                placeholder="Lookup result..."
                {...register('roomNumber')}
                readOnly
                className="h-10 bg-muted cursor-not-allowed"
              />
              {errors.roomNumber && (
                <p className="text-xs text-red-600 dark:text-red-400">{errors.roomNumber.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Ward</label>
              <Input
                placeholder="Lookup result..."
                {...register('ward')}
                readOnly
                className="h-10 bg-muted cursor-not-allowed"
              />
              {errors.ward && (
                <p className="text-xs text-red-600 dark:text-red-400">{errors.ward.message}</p>
              )}
            </div>
          </div>

          {/* Test Type & Priority */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Test Type</label>
              <Controller
                name="testType"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className="h-10">
                      <SelectValue placeholder="Select test" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="blood_test">Blood Test</SelectItem>
                      <SelectItem value="urine_test">Urine Test</SelectItem>
                      <SelectItem value="xray">X-Ray</SelectItem>
                      <SelectItem value="ct_scan">CT Scan</SelectItem>
                      <SelectItem value="mri">MRI</SelectItem>
                      <SelectItem value="ecg">ECG</SelectItem>
                      <SelectItem value="covid_test">COVID Test</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.testType && (
                <p className="text-xs text-red-600 dark:text-red-400">{errors.testType.message}</p>
              )}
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
            <label className="text-sm font-medium text-foreground">Description (Optional)</label>
            <Textarea
              placeholder="Additional clinical notes..."
              {...register('description')}
              className="min-h-20"
            />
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
              Create Lab Request
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
