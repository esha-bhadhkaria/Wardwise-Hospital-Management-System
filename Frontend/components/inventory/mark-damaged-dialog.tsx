'use client'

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
import { useMarkInventoryDamaged } from '@/hooks/useInventory'
import { useToast } from '@/components/providers/toast-provider'
import { Loader2 } from 'lucide-react'
import type { InventoryItem } from '@/services/inventory.service'

interface MarkDamagedDialogProps {
  item: InventoryItem
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function MarkDamagedDialog({ item, open, onOpenChange }: MarkDamagedDialogProps) {
  const markDamaged = useMarkInventoryDamaged()
  const { success, error: toastError } = useToast()

  const isFood = item.category === 'food'
  const actionType = isFood ? 'expired' : 'damaged'
  const actionLabel = isFood ? 'Mark Expired' : 'Mark Damaged'

  const totalDamagedExpired = (item.damagedQuantity || 0) + (item.expiredQuantity || 0)
  const availableQty = Math.max(0, item.quantity - item.assignedQuantity - totalDamagedExpired)

  const damageSchema = z.object({
    quantity: z.coerce
      .number()
      .min(1, 'Quantity must be at least 1')
      .max(availableQty, `Cannot mark more than available stock (${availableQty} ${item.unit})`),
  })

  type DamageFormData = z.infer<typeof damageSchema>

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<DamageFormData>({
    resolver: zodResolver(damageSchema) as any,
    defaultValues: {
      quantity: availableQty,
    },
  })

  const onSubmit = async (data: DamageFormData) => {
    try {
      await markDamaged.mutateAsync({
        id: item._id,
        quantity: data.quantity,
      })

      success(
        isFood ? 'Inventory Expired' : 'Inventory Damaged',
        `Successfully marked ${data.quantity} ${item.unit} of ${item.itemName} as ${actionType}.`
      )
      reset()
      onOpenChange(false)
    } catch (err: any) {
      toastError('Update Failed', err?.response?.data?.message ?? 'Please try again.')
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>{actionLabel} - {item.itemName}</DialogTitle>
          <DialogDescription>
            {isFood
              ? 'Mark a specific quantity of food inventory as expired.'
              : 'Mark a specific quantity of equipment or supplies as damaged.'}
          </DialogDescription>
        </DialogHeader>

        <div className="p-1.5 text-sm bg-muted rounded-lg space-y-1 px-3 py-2 my-2 text-muted-foreground">
          <div className="flex justify-between">
            <span>Total Stock:</span>
            <span className="font-semibold text-foreground">{item.quantity} {item.unit}</span>
          </div>
          <div className="flex justify-between">
            <span>Available Stock:</span>
            <span className="font-semibold text-foreground">{availableQty} {item.unit}</span>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground capitalize">
              Quantity ({item.unit}) to mark as {actionType} *
            </label>
            <Input
              type="number"
              {...register('quantity')}
              className="h-10"
            />
            {errors.quantity && (
              <p className="text-xs text-red-600 dark:text-red-400">{errors.quantity.message}</p>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-border">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={markDamaged.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={markDamaged.isPending}
              variant={isFood ? 'destructive' : 'default'}
              className="gap-2"
            >
              {markDamaged.isPending && (
                <Loader2 className="w-4 h-4 animate-spin" />
              )}
              {actionLabel}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
