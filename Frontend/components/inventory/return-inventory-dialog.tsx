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
import { useReturnInventoryItem } from '@/hooks/useInventory'
import { useToast } from '@/components/providers/toast-provider'
import { Loader2 } from 'lucide-react'
import type { InventoryItem } from '@/services/inventory.service'

interface ReturnInventoryDialogProps {
  item: InventoryItem
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ReturnInventoryDialog({ item, open, onOpenChange }: ReturnInventoryDialogProps) {
  const returnItem = useReturnInventoryItem()
  const { success, error: toastError } = useToast()

  const maxReturn = item.assignedQuantity

  const returnSchema = z.object({
    quantityReturned: z.coerce
      .number()
      .min(1, 'Must return at least 1')
      .max(maxReturn, `Cannot return more than assigned (${maxReturn} ${item.unit})`),
  })

  type ReturnFormData = z.infer<typeof returnSchema>

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ReturnFormData>({
    resolver: zodResolver(returnSchema) as any,
    defaultValues: {
      quantityReturned: maxReturn,
    },
  })

  const onSubmit = async (data: ReturnFormData) => {
    try {
      await returnItem.mutateAsync({
        id: item._id,
        data: {
          quantityReturned: data.quantityReturned,
        },
      })

      success('Inventory Returned', `Successfully returned ${data.quantityReturned} ${item.unit} to stock.`)
      reset()
      onOpenChange(false)
    } catch (err: any) {
      toastError('Return Failed', err?.response?.data?.message ?? 'Please try again.')
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Return {item.itemName}</DialogTitle>
          <DialogDescription>
            Return assigned inventory items back to main stock.
          </DialogDescription>
        </DialogHeader>

        <div className="p-1 text-sm bg-muted rounded-lg flex justify-between px-3 py-2 my-2 text-muted-foreground">
          <span>Assigned Quantity: <strong>{item.assignedQuantity} {item.unit}</strong></span>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">
              Quantity to Return ({item.unit}) *
            </label>
            <Input
              type="number"
              {...register('quantityReturned')}
              className="h-10"
            />
            {errors.quantityReturned && (
              <p className="text-xs text-red-600 dark:text-red-400">{errors.quantityReturned.message}</p>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-border">
            <Button
              type="button"
              variant="outline"
              onClick={() => { reset(); onOpenChange(false) }}
              disabled={returnItem.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={returnItem.isPending || maxReturn === 0}
              className="gap-2"
            >
              {returnItem.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
              Return Stock
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
