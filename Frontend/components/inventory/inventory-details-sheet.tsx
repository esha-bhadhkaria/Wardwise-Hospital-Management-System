'use client'

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import type { InventoryItem } from '@/services/inventory.service'
import { format, differenceInDays } from 'date-fns'

interface InventoryDetailsSheetProps {
  item: InventoryItem
  open: boolean
  onOpenChange: (open: boolean) => void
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

const statusColors: Record<string, string> = {
  available: 'bg-green-100 text-green-800 border-green-300 dark:bg-green-900/30 dark:text-green-200',
  assigned: 'bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-900/30 dark:text-blue-200',
  out_of_stock: 'bg-red-100 text-red-800 border-red-300 dark:bg-red-900/30 dark:text-red-200',
  damaged: 'bg-yellow-100 text-yellow-800 border-yellow-300 dark:bg-yellow-900/30 dark:text-yellow-200',
}

export function InventoryDetailsSheet({ item, open, onOpenChange }: InventoryDetailsSheetProps) {
  const availableQuantity = item.quantity - item.assignedQuantity - (item.damagedQuantity || 0) - (item.expiredQuantity || 0)
  
  // Calculate expiry warning status
  let expiryStatus: 'none' | 'soon' | 'expired' = 'none'
  let expiryDiffDays = 0

  if (item.expiryDate) {
    const expiry = new Date(item.expiryDate)
    const today = new Date()
    expiryDiffDays = differenceInDays(expiry, today)
    if (expiry < today) {
      expiryStatus = 'expired'
    } else if (expiryDiffDays <= 30) {
      expiryStatus = 'soon'
    }
  }

  const safeDate = (dateStr?: string) => {
    if (!dateStr) return '—'
    try {
      return format(new Date(dateStr), 'PPP')
    } catch {
      return '—'
    }
  }

  const safeDateTime = (dateStr?: string) => {
    if (!dateStr) return '—'
    try {
      return format(new Date(dateStr), 'MMM dd, yyyy HH:mm')
    } catch {
      return '—'
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:w-[540px] max-w-xl max-h-screen overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Inventory Details</SheetTitle>
          <SheetDescription>
            Full metadata, stock status, and assignment logs for {item.itemName}.
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-6 mt-6">
          {/* Header section */}
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-xl font-bold text-foreground">{item.itemName}</h2>
              <p className="text-xs text-muted-foreground capitalize mt-0.5">
                Category: {categoryLabels[item.category] ?? item.category}
              </p>
            </div>
            <div className="flex flex-col gap-1 items-end">
              <Badge className={`capitalize ${statusColors[item.status] ?? ''}`}>
                {item.status.replace('_', ' ')}
              </Badge>
              {expiryStatus === 'expired' && (
                <Badge className="bg-red-100 text-red-800 border-red-300">Expired</Badge>
              )}
              {expiryStatus === 'soon' && (
                <Badge className="bg-yellow-100 text-yellow-800 border-yellow-300">Expiry Soon ({expiryDiffDays}d)</Badge>
              )}
            </div>
          </div>

          {/* Quantities Panel */}
          <div className="grid grid-cols-4 gap-2 p-4 rounded-xl border border-border bg-card">
            <div className="text-center border-r border-border">
              <p className="text-[10px] text-muted-foreground uppercase tracking-wide">Total</p>
              <p className="text-sm font-bold text-foreground mt-1">{item.quantity} <span className="text-[10px] font-normal text-muted-foreground">{item.unit}</span></p>
            </div>
            <div className="text-center border-r border-border">
              <p className="text-[10px] text-muted-foreground uppercase tracking-wide">Assigned</p>
              <p className="text-sm font-bold text-primary mt-1">{item.assignedQuantity} <span className="text-[10px] font-normal text-muted-foreground">{item.unit}</span></p>
            </div>
            <div className="text-center border-r border-border">
              <p className="text-[10px] text-muted-foreground uppercase tracking-wide">Damaged/Exp</p>
              <p className="text-sm font-bold text-yellow-600 mt-1">{(item.damagedQuantity || 0) + (item.expiredQuantity || 0)} <span className="text-[10px] font-normal text-muted-foreground">{item.unit}</span></p>
            </div>
            <div className="text-center">
              <p className="text-[10px] text-muted-foreground uppercase tracking-wide">Available</p>
              <p className="text-sm font-bold text-green-600 mt-1">{availableQuantity} <span className="text-[10px] font-normal text-muted-foreground">{item.unit}</span></p>
            </div>
          </div>

          {/* Info grid */}
          <div className="grid grid-cols-2 gap-y-4 gap-x-6 text-sm">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide">Storage Location</p>
              <p className="font-medium mt-1">{item.location || '—'}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide">Supplier</p>
              <p className="font-medium mt-1">{item.supplier || '—'}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide">Expiration Date</p>
              <p className="font-medium mt-1">{item.expiryDate ? safeDate(item.expiryDate) : 'N/A'}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide">Min Stock Alert Level</p>
              <p className="font-medium mt-1">{item.minimumStock || 0} {item.unit}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide">Damaged Quantity</p>
              <p className="font-medium text-yellow-600 mt-1">{item.damagedQuantity || 0} {item.unit}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide">Expired Quantity</p>
              <p className="font-medium text-rose-600 mt-1">{item.expiredQuantity || 0} {item.unit}</p>
            </div>
          </div>

          {/* Assignment History */}
          <div className="pt-4 border-t border-border">
            <h3 className="font-semibold text-foreground mb-3 text-base">Assignment History</h3>
            {item.assignmentHistory && item.assignmentHistory.length > 0 ? (
              <div className="border border-border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-card">
                      <TableHead className="py-2 text-[10px] uppercase font-bold">Location/Patient</TableHead>
                      <TableHead className="py-2 text-[10px] uppercase font-bold text-center">Qty</TableHead>
                      <TableHead className="py-2 text-[10px] uppercase font-bold">Assigned By</TableHead>
                      <TableHead className="py-2 text-[10px] uppercase font-bold">Date</TableHead>
                      <TableHead className="py-2 text-[10px] uppercase font-bold text-right">State</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {item.assignmentHistory.map((history, idx) => (
                      <TableRow key={idx} className="hover:bg-muted/50 text-xs">
                      <TableCell className="py-2">
                        <p className="font-medium">{history.roomNumber}</p>
                        {history.patientName && (
                          <p className="text-[10px] text-muted-foreground">{history.patientName} ({history.patientId})</p>
                        )}
                      </TableCell>
                      <TableCell className="py-2 text-center font-semibold">
                        {history.quantityAssigned}
                      </TableCell>
                      <TableCell className="py-2">
                        <p className="font-medium text-xs">{history.assignedBy?.name || 'Staff'}</p>
                        <p className="text-[9px] text-muted-foreground uppercase font-mono">{history.assignedBy?.role || ''}</p>
                      </TableCell>
                      <TableCell className="py-2 text-muted-foreground">
                        {safeDateTime(history.assignedAt)}
                      </TableCell>
                      <TableCell className="py-2 text-right">
                        {history.quantityReturned && history.quantityReturned >= history.quantityAssigned ? (
                          <Badge variant="outline" className="text-[9px] bg-green-50 text-green-700 border-green-200 uppercase font-semibold scale-90">Returned</Badge>
                        ) : history.quantityReturned && history.quantityReturned > 0 ? (
                          <Badge variant="outline" className="text-[9px] bg-yellow-50 text-yellow-700 border-yellow-200 uppercase font-semibold scale-90">Part Returned</Badge>
                        ) : (
                          <Badge variant="outline" className="text-[9px] bg-blue-50 text-blue-700 border-blue-200 uppercase font-semibold scale-90">Active</Badge>
                        )}
                      </TableCell>
                    </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No assignment history found for this item.</p>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
