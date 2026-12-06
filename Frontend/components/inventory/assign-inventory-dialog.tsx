'use client'

import { useState, useEffect } from 'react'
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
import { useAssignInventoryItem } from '@/hooks/useInventory'
import { useAuth } from '@/hooks/useAuth'
import { useToast } from '@/components/providers/toast-provider'
import { Loader2 } from 'lucide-react'
import type { InventoryItem } from '@/services/inventory.service'
import { patientService } from '@/services/patient.service'

interface AssignInventoryDialogProps {
  item: InventoryItem
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function AssignInventoryDialog({ item, open, onOpenChange }: AssignInventoryDialogProps) {
  const { user } = useAuth()
  const assignItem = useAssignInventoryItem()
  const { success, error: toastError } = useToast()

  const availableQuantity = item.quantity - item.assignedQuantity

  const assignSchema = z.object({
    patientId: z.string().optional(),
    patientName: z.string().optional(),
    roomNumber: z.string().min(1, 'Room number is required'),
    ward: z.string().optional(),
    quantityAssigned: z.coerce
      .number()
      .min(1, 'Must assign at least 1')
      .max(availableQuantity, `Cannot assign more than available stock (${availableQuantity} ${item.unit})`),
    remarks: z.string().optional(),
  })

  type AssignFormData = z.infer<typeof assignSchema>

  const {
    register,
    handleSubmit,
    formState: { errors },
    control,
    watch,
    setValue,
    reset,
  } = useForm<AssignFormData>({
    resolver: zodResolver(assignSchema) as any,
    defaultValues: {
      patientId: '',
      patientName: '',
      roomNumber: item.location || '',
      ward: '',
      quantityAssigned: 1,
      remarks: '',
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
        // Patient not found
      }
    }, 500)
    return () => clearTimeout(timer)
  }, [patientId, setValue])

  const onSubmit = async (data: AssignFormData) => {
    try {
      await assignItem.mutateAsync({
        id: item._id,
        data: {
          roomNumber: data.roomNumber,
          patientId: data.patientId || undefined,
          patientName: data.patientName || undefined,
          quantityAssigned: data.quantityAssigned,
          assignedBy: {
            staffId: user?.staffId || user?._id || 'unknown',
            name: user?.name || 'Unknown',
            role: user?.role?.name || 'nurse',
          },
          remarks: data.remarks,
        },
      })

      success('Inventory Assigned', `Successfully assigned ${data.quantityAssigned} ${item.unit} to Room ${data.roomNumber}.`)
      reset()
      onOpenChange(false)
    } catch (err: any) {
      toastError('Assignment Failed', err?.response?.data?.message ?? 'Please try again.')
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Assign {item.itemName}</DialogTitle>
          <DialogDescription>
            Assign stock items to a patient or specific room location.
          </DialogDescription>
        </DialogHeader>

        <div className="p-1 text-sm bg-muted rounded-lg flex justify-between px-3 py-2 my-2 text-muted-foreground">
          <span>In Stock: <strong>{item.quantity} {item.unit}</strong></span>
          <span>Assigned: <strong>{item.assignedQuantity} {item.unit}</strong></span>
          <span>Available: <strong className="text-foreground">{availableQuantity} {item.unit}</strong></span>
        </div>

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
            </div>
          </div>

          {/* Room Number & Ward */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Room / Location *</label>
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
            </div>
          </div>

          {/* Quantity to Assign */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">
              Quantity to Assign ({item.unit}) *
            </label>
            <Input
              type="number"
              {...register('quantityAssigned')}
              className="h-10"
            />
            {errors.quantityAssigned && (
              <p className="text-xs text-red-600 dark:text-red-400">{errors.quantityAssigned.message}</p>
            )}
          </div>

          {/* Remarks */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Remarks / Notes</label>
            <Input
              placeholder="e.g., Given for treatment"
              {...register('remarks')}
              className="h-10"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-border">
            <Button
              type="button"
              variant="outline"
              onClick={() => { reset(); onOpenChange(false) }}
              disabled={assignItem.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={assignItem.isPending || availableQuantity === 0}
              className="gap-2"
            >
              {assignItem.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
              Assign Item
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
