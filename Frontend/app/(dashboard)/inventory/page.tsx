'use client'

import { useState } from 'react'
import { Plus, AlertTriangle, Download, Archive } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { InventoryTable } from '@/components/inventory/inventory-table'
import { InventoryFilters } from '@/components/inventory/inventory-filters'
import { CreateInventoryDialog } from '@/components/inventory/create-inventory-dialog'
import { EditInventoryDialog } from '@/components/inventory/edit-inventory-dialog'
import { AssignInventoryDialog } from '@/components/inventory/assign-inventory-dialog'
import { ReturnInventoryDialog } from '@/components/inventory/return-inventory-dialog'
import { MarkDamagedDialog } from '@/components/inventory/mark-damaged-dialog'
import { InventoryDetailsSheet } from '@/components/inventory/inventory-details-sheet'
import { DeleteConfirmationDialog } from '@/components/ui/delete-confirmation-dialog'
import {
  useFetchInventoryItems,
  useDeleteInventoryItem,
  useMarkInventoryDamaged,
} from '@/hooks/useInventory'
import { useToast } from '@/components/providers/toast-provider'
import { useAuth } from '@/hooks/useAuth'
import { useDebounce } from '@/hooks/useDebounce'

export default function InventoryPage() {
  const { user } = useAuth()
  const { success, error } = useToast()

  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [status, setStatus] = useState('')

  // Dialog and Sheet states
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [showEditDialog, setShowEditDialog] = useState(false)
  const [showAssignDialog, setShowAssignDialog] = useState(false)
  const [showReturnDialog, setShowReturnDialog] = useState(false)
  const [showDamageDialog, setShowDamageDialog] = useState(false)
  const [showDetailsSheet, setShowDetailsSheet] = useState(false)

  const [selectedItem, setSelectedItem] = useState<any>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const isSupervisorOrAdmin =
    user?.role?.name === 'admin' || user?.role?.name === 'supervisor'

  const debouncedSearch = useDebounce(search, 400)

  const filters = {
    search: debouncedSearch || undefined,
    category: category || undefined,
    status: status || undefined,
  }

  const { data, isLoading, error: fetchError } = useFetchInventoryItems(page, 10, filters)

  const deleteItem = useDeleteInventoryItem()
  const markDamaged = useMarkInventoryDamaged()

  const handleClearFilters = () => {
    setSearch('')
    setCategory('')
    setStatus('')
    setPage(1)
  }

  const handleDelete = () => {
    if (!deletingId) return
    deleteItem.mutate(deletingId, {
      onSuccess: () => {
        success('Item Deleted', 'Successfully removed inventory item.')
        setDeletingId(null)
      },
      onError: (err: any) => {
        error('Delete Failed', err?.response?.data?.message ?? 'Please try again.')
        setDeletingId(null)
      },
    })
  }

  const handleMarkDamaged = (item: any) => {
    setSelectedItem(item)
    setShowDamageDialog(true)
  }

  const handleAction = (item: any, action: 'edit' | 'assign' | 'return' | 'details') => {
    setSelectedItem(item)
    if (action === 'edit') setShowEditDialog(true)
    if (action === 'assign') setShowAssignDialog(true)
    if (action === 'return') setShowReturnDialog(true)
    if (action === 'details') setShowDetailsSheet(true)
  }

  return (
    <div className="flex-1 space-y-6 p-4 md:p-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Inventory</h1>
          <p className="text-sm text-muted-foreground mt-2">
            Track and manage hospital inventory and supplies
          </p>
        </div>
        {isSupervisorOrAdmin && (
          <Button onClick={() => setShowCreateDialog(true)} className="gap-2 bg-gradient-to-r from-primary to-accent text-white">
            <Plus className="w-4 h-4" />
            Add Item
          </Button>
        )}
      </div>

      {/* Filters */}
      <InventoryFilters
        search={search}
        onSearchChange={setSearch}
        category={category}
        onCategoryChange={setCategory}
        status={status}
        onStatusChange={setStatus}
        onClear={handleClearFilters}
      />

      {/* Inventory Table */}
      <Card className="card-elevated">
        <CardHeader>
          <CardTitle>Stock Items</CardTitle>
          <CardDescription>
            {data?.totalItems ? `Showing ${data.count} of ${data.totalItems} items` : 'No items found'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <InventoryTable
            items={data?.data || []}
            isLoading={isLoading}
            onEdit={(item) => handleAction(item, 'edit')}
            onDelete={(id) => setDeletingId(id)}
            onAssign={(item) => handleAction(item, 'assign')}
            onReturn={(item) => handleAction(item, 'return')}
            onDamage={handleMarkDamaged}
            onShowDetails={(item) => handleAction(item, 'details')}
          />

          {/* Pagination */}
          {data && data.totalPages > 1 && (
            <div className="flex items-center justify-between mt-4 pt-4 border-t border-border">
              <p className="text-sm text-muted-foreground">
                Page {data.currentPage} of {data.totalPages}
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  disabled={page === 1}
                  onClick={() => setPage(page - 1)}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  disabled={page === data.totalPages}
                  onClick={() => setPage(page + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* CREATE DIALOG */}
      {showCreateDialog && (
        <CreateInventoryDialog
          open={showCreateDialog}
          onOpenChange={setShowCreateDialog}
        />
      )}

      {/* EDIT DIALOG */}
      {showEditDialog && selectedItem && (
        <EditInventoryDialog
          item={selectedItem}
          open={showEditDialog}
          onOpenChange={setShowEditDialog}
        />
      )}

      {/* ASSIGN DIALOG */}
      {showAssignDialog && selectedItem && (
        <AssignInventoryDialog
          item={selectedItem}
          open={showAssignDialog}
          onOpenChange={setShowAssignDialog}
        />
      )}

      {/* RETURN DIALOG */}
      {showReturnDialog && selectedItem && (
        <ReturnInventoryDialog
          item={selectedItem}
          open={showReturnDialog}
          onOpenChange={setShowReturnDialog}
        />
      )}

      {/* DAMAGE DIALOG */}
      {showDamageDialog && selectedItem && (
        <MarkDamagedDialog
          item={selectedItem}
          open={showDamageDialog}
          onOpenChange={setShowDamageDialog}
        />
      )}

      {/* DETAILS SHEET */}
      {showDetailsSheet && selectedItem && (
        <InventoryDetailsSheet
          item={selectedItem}
          open={showDetailsSheet}
          onOpenChange={setShowDetailsSheet}
        />
      )}

      {/* DELETE DIALOG */}
      <DeleteConfirmationDialog
        open={!!deletingId}
        onOpenChange={(open) => !open && setDeletingId(null)}
        onConfirm={handleDelete}
        title="Delete Inventory Item"
        description="Are you sure you want to delete this inventory item? This will remove all of its records permanently."
        isLoading={deleteItem.isPending}
      />
    </div>
  )
}
