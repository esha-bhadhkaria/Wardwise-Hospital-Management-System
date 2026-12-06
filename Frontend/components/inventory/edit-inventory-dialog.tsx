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
import { useUpdateInventoryItem } from '@/hooks/useInventory'
import { useToast } from '@/components/providers/toast-provider'
import { Loader2 } from 'lucide-react'
import type { InventoryItem } from '@/services/inventory.service'
import { useEffect } from 'react'

const itemSchema = z.object({
  itemName: z.string().min(1, 'Item name is required'),
  category: z.enum([
    'medicine',
    'equipment',
    'consumable',
    'oxygen',
    'lab_supply',
    'furniture',
    'food',
    'maintenance',
  ]),
  quantity: z.coerce.number().min(0, 'Quantity must be non-negative'),
  unit: z.string().min(1, 'Unit is required'),
  minimumStock: z.coerce.number().min(0, 'Alert level must be non-negative').optional(),
  supplier: z.string().optional(),
  expiryDate: z.string().optional(),
  location: z.string().optional(),
})

type ItemFormData = z.infer<typeof itemSchema>

interface EditInventoryDialogProps {
  item: InventoryItem
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function EditInventoryDialog({ item, open, onOpenChange }: EditInventoryDialogProps) {
  const updateItem = useUpdateInventoryItem()
  const { success, error } = useToast()

  const formatDatePicker = (dateStr?: string) => {
    if (!dateStr) return ''
    try {
      return new Date(dateStr).toISOString().split('T')[0]
    } catch {
      return ''
    }
  }

  const {
    register,
    handleSubmit,
    formState: { errors },
    control,
    reset,
  } = useForm<ItemFormData>({
    resolver: zodResolver(itemSchema) as any,
    defaultValues: {
      itemName: item.itemName,
      category: item.category,
      quantity: item.quantity,
      unit: item.unit,
      minimumStock: item.minimumStock,
      supplier: item.supplier || '',
      expiryDate: formatDatePicker(item.expiryDate),
      location: item.location || '',
    },
  })

  useEffect(() => {
    if (item && open) {
      reset({
        itemName: item.itemName,
        category: item.category,
        quantity: item.quantity,
        unit: item.unit,
        minimumStock: item.minimumStock,
        supplier: item.supplier || '',
        expiryDate: formatDatePicker(item.expiryDate),
        location: item.location || '',
      })
    }
  }, [item, open, reset])

  const onSubmit = async (data: ItemFormData) => {
    try {
      await updateItem.mutateAsync({
        id: item._id,
        item: {
          itemName: data.itemName,
          category: data.category,
          quantity: data.quantity,
          unit: data.unit,
          minimumStock: data.minimumStock,
          supplier: data.supplier || undefined,
          expiryDate: data.expiryDate || undefined,
          location: data.location || undefined,
        },
      })
      success('Item Updated', 'Successfully updated inventory item.')
      onOpenChange(false)
    } catch (err: any) {
      error('Failed to update item', err?.response?.data?.message ?? 'Please try again.')
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Edit Stock Item</DialogTitle>
          <DialogDescription>
            Update stock specifications and categories.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Item Name *</label>
              <Input placeholder="e.g., Paracetamol 500mg" {...register('itemName')} className="h-10" />
              {errors.itemName && (
                <p className="text-xs text-red-600 dark:text-red-400">{errors.itemName.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Category *</label>
              <Controller
                name="category"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className="h-10">
                      <SelectValue placeholder="Select Category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="medicine">Medicine</SelectItem>
                      <SelectItem value="equipment">Equipment</SelectItem>
                      <SelectItem value="consumable">Consumable</SelectItem>
                      <SelectItem value="oxygen">Oxygen</SelectItem>
                      <SelectItem value="lab_supply">Lab Supply</SelectItem>
                      <SelectItem value="furniture">Furniture</SelectItem>
                      <SelectItem value="food">Food</SelectItem>
                      <SelectItem value="maintenance">Maintenance</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Stock Quantity *</label>
              <Input type="number" {...register('quantity')} className="h-10" />
              {errors.quantity && (
                <p className="text-xs text-red-600 dark:text-red-400">{errors.quantity.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Unit *</label>
              <Input placeholder="e.g., vials, boxes, pcs" {...register('unit')} className="h-10" />
              {errors.unit && (
                <p className="text-xs text-red-600 dark:text-red-400">{errors.unit.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Min Alert Level</label>
              <Input type="number" {...register('minimumStock')} className="h-10" />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Storage Location</label>
              <Input placeholder="e.g., Ward A Closet" {...register('location')} className="h-10" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Supplier Name</label>
              <Input placeholder="e.g., Pfizer Labs" {...register('supplier')} className="h-10" />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Expiry Date</label>
              <Input type="date" {...register('expiryDate')} className="h-10" />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-border">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={updateItem.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={updateItem.isPending}
              className="gap-2"
            >
              {updateItem.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
              Save Changes
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
