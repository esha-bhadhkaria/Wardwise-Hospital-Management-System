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
import { useCreateInventoryItem } from '@/hooks/useInventory'
import { useToast } from '@/components/providers/toast-provider'
import { Loader2 } from 'lucide-react'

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
  unit: z.string().min(1, 'Unit (e.g. pieces, vials) is required'),
  minimumStock: z.coerce.number().min(0, 'Alert level must be non-negative').optional(),
  supplier: z.string().optional(),
  expiryDate: z.string().optional(),
  location: z.string().optional(),
})

type ItemFormData = z.infer<typeof itemSchema>

interface CreateInventoryDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CreateInventoryDialog({ open, onOpenChange }: CreateInventoryDialogProps) {
  const createItem = useCreateInventoryItem()
  const { success, error } = useToast()

  const {
    register,
    handleSubmit,
    formState: { errors },
    control,
    reset,
  } = useForm<ItemFormData>({
    resolver: zodResolver(itemSchema) as any,
    defaultValues: {
      category: 'consumable',
      quantity: 10,
      unit: 'pcs',
      minimumStock: 5,
      location: 'Store A',
    },
  })

  const onSubmit = async (data: ItemFormData) => {
    try {
      await createItem.mutateAsync({
        itemName: data.itemName,
        category: data.category,
        quantity: data.quantity,
        unit: data.unit,
        minimumStock: data.minimumStock,
        supplier: data.supplier || undefined,
        expiryDate: data.expiryDate || undefined,
        location: data.location || undefined,
      })
      success('Item Created', 'Successfully added item to inventory.')
      reset()
      onOpenChange(false)
    } catch (err: any) {
      error('Failed to create item', err?.response?.data?.message ?? 'Please try again.')
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Register New Stock Item</DialogTitle>
          <DialogDescription>
            Register details to track a new hospital supply or medical equipment.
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
              <label className="text-sm font-medium text-foreground">Starting Quantity *</label>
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
              <label className="text-sm font-medium text-foreground">Expiry Date (Optional)</label>
              <Input type="date" {...register('expiryDate')} className="h-10" />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-border">
            <Button
              type="button"
              variant="outline"
              onClick={() => { reset(); onOpenChange(false) }}
              disabled={createItem.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={createItem.isPending}
              className="gap-2"
            >
              {createItem.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
              Create Item
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
