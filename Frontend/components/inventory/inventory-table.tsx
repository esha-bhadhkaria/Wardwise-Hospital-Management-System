'use client'

import { useState } from 'react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu'
import { MoreHorizontal, Edit, Trash2, ArrowUpRight, ArrowDownLeft, Ban, Eye, AlertTriangle } from 'lucide-react'
import type { InventoryItem } from '@/services/inventory.service'
import { TableSkeleton } from '@/components/ui/loading-skeleton'
import { EmptyState } from '@/components/ui/empty-state'
import { Archive } from 'lucide-react'
import { differenceInDays } from 'date-fns'

interface InventoryTableProps {
  items: InventoryItem[]
  isLoading: boolean
  onEdit: (item: InventoryItem) => void
  onDelete: (id: string) => void
  onAssign: (item: InventoryItem) => void
  onReturn: (item: InventoryItem) => void
  onDamage: (item: InventoryItem) => void
  onShowDetails: (item: InventoryItem) => void
}

const statusColors: Record<string, string> = {
  available: 'bg-green-100 text-green-800 border-green-300 dark:bg-green-900/30 dark:text-green-200',
  assigned: 'bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-900/30 dark:text-blue-200',
  out_of_stock: 'bg-red-100 text-red-800 border-red-300 dark:bg-red-900/30 dark:text-red-200',
  damaged: 'bg-yellow-100 text-yellow-800 border-yellow-300 dark:bg-yellow-900/30 dark:text-yellow-200',
  expired: 'bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-900/30 dark:text-rose-200',
}

const categoryLabels: Record<string, string> = {
  medicine: 'Medicine',
  equipment: 'Equipment',
  consumable: 'Consumable',
  oxygen: 'Oxygen',
  lab_supply: 'Lab Supply',
  furniture: 'Furniture',
  food: 'Food',
  maintenance: 'Maintenance',
}

export function InventoryTable({
  items,
  isLoading,
  onEdit,
  onDelete,
  onAssign,
  onReturn,
  onDamage,
  onShowDetails,
}: InventoryTableProps) {
  if (isLoading) return <TableSkeleton rows={5} cols={8} />

  if (items.length === 0) {
    return (
      <EmptyState
        icon={Archive}
        title="No inventory items found"
        description="Try adjusting your filters or add a new inventory item."
      />
    )
  }

  // Helper to determine expiry badge
  const getExpiryBadge = (expiryDate?: string) => {
    if (!expiryDate) return null
    try {
      const expiry = new Date(expiryDate)
      const today = new Date()
      const diffDays = differenceInDays(expiry, today)
      if (expiry < today) {
        return (
          <Badge className="bg-red-100 text-red-800 border-red-200 dark:bg-red-900/40 dark:text-red-200 text-[10px] h-5 scale-90 select-none">
            Expired
          </Badge>
        )
      } else if (diffDays <= 30) {
        return (
          <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/40 dark:text-yellow-200 text-[10px] h-5 scale-90 select-none">
            Expiring Soon
          </Badge>
        )
      }
    } catch {
      return null
    }
    return null
  }

  return (
    <div className="rounded-lg border border-border overflow-x-auto w-full">
      <Table>
        <TableHeader>
          <TableRow className="bg-card/50">
            <TableHead>Item Name</TableHead>
            <TableHead>Category</TableHead>
            <TableHead>Total Quantity</TableHead>
            <TableHead>Assigned Quantity</TableHead>
            <TableHead>Available Quantity</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Location</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item) => {
            const availableQuantity = Math.max(0, item.quantity - item.assignedQuantity - (item.damagedQuantity || 0) - (item.expiredQuantity || 0))
            const expiryBadge = getExpiryBadge(item.expiryDate)

            return (
              <TableRow key={item._id} className="hover:bg-muted/50">
                <TableCell className="font-semibold">
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <span>{item.itemName}</span>
                      {expiryBadge}
                    </div>
                  </div>
                </TableCell>
                <TableCell className="text-sm">
                  {categoryLabels[item.category] ?? item.category}
                </TableCell>
                <TableCell className="text-sm font-medium">
                  {item.quantity} {item.unit}
                </TableCell>
                <TableCell className="text-sm font-medium text-primary">
                  {item.assignedQuantity} {item.unit}
                </TableCell>
                <TableCell className="text-sm font-medium text-green-600">
                  {availableQuantity} {item.unit}
                </TableCell>
                <TableCell>
                  <Badge className={`capitalize ${statusColors[item.status] ?? ''}`}>
                    {item.status.replace('_', ' ')}
                  </Badge>
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {item.location || '—'}
                </TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm">
                        <MoreHorizontal className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Actions</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onClick={() => onShowDetails(item)}
                        className="flex items-center gap-2 cursor-pointer"
                      >
                        <Eye className="w-4 h-4" />
                        Show Full Detail
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => onAssign(item)}
                        disabled={availableQuantity === 0}
                        className="flex items-center gap-2 cursor-pointer text-blue-600 dark:text-blue-400"
                      >
                        <ArrowUpRight className="w-4 h-4" />
                        Assign Stock
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => onReturn(item)}
                        disabled={item.assignedQuantity === 0}
                        className="flex items-center gap-2 cursor-pointer text-green-600 dark:text-green-400"
                      >
                        <ArrowDownLeft className="w-4 h-4" />
                        Return Stock
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => onDamage(item)}
                        disabled={availableQuantity === 0}
                        className="flex items-center gap-2 cursor-pointer text-yellow-600 dark:text-yellow-400"
                      >
                        <Ban className="w-4 h-4" />
                        {item.category === 'food' ? 'Mark Expired' : 'Mark Damaged'}
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onClick={() => onEdit(item)}
                        className="flex items-center gap-2 cursor-pointer"
                      >
                        <Edit className="w-4 h-4" />
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => onDelete(item._id)}
                        className="flex items-center gap-2 cursor-pointer text-red-600 dark:text-red-400"
                      >
                        <Trash2 className="w-4 h-4" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}
