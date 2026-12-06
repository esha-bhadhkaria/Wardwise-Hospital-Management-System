'use client'

import { useState } from 'react'
import { Plus, Wrench } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { MaintenanceTable } from '@/components/maintenance/maintenance-table'
import { MaintenanceFilters } from '@/components/maintenance/maintenance-filters'
import { CreateTicketDialog } from '@/components/maintenance/create-ticket-dialog'
import { EditTicketDialog } from '@/components/maintenance/edit-ticket-dialog'
import { AssignTicketDialog } from '@/components/maintenance/assign-ticket-dialog'
import { UpdateStatusDialog } from '@/components/maintenance/update-status-dialog'
import { MaintenanceDetailsSheet } from '@/components/maintenance/maintenance-details-sheet'
import { useFetchMaintenanceTickets, useDeleteMaintenanceTicket } from '@/hooks/useMaintenance'
import { DeleteConfirmationDialog } from '@/components/ui/delete-confirmation-dialog'
import { useToast } from '@/components/providers/toast-provider'
import { useAuth } from '@/hooks/useAuth'
import { useDebounce } from '@/hooks/useDebounce'
import { Card, CardContent } from '@/components/ui/card'

export default function MaintenancePage() {
  const { user } = useAuth()
  const role = user?.role?.name || ''
  const isAdmin = role === 'admin' || role === 'supervisor'

  // Dialog and details states
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [showEditDialog, setShowEditDialog] = useState(false)
  const [showAssignDialog, setShowAssignDialog] = useState(false)
  const [showStatusDialog, setShowStatusDialog] = useState(false)
  const [showDetailsSheet, setShowDetailsSheet] = useState(false)

  const [selectedTicket, setSelectedTicket] = useState<any>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const { success, error } = useToast()
  const deleteTicket = useDeleteMaintenanceTicket()

  // 1. Unified state (Admin, Supervisor)
  const [unifiedPage, setUnifiedPage] = useState(1)
  const [unifiedSearch, setUnifiedSearch] = useState('')
  const [unifiedPriority, setUnifiedPriority] = useState('')
  const [unifiedStatus, setUnifiedStatus] = useState('')
  const debouncedUnifiedSearch = useDebounce(unifiedSearch, 400)
  const { data: unifiedData, isLoading: unifiedLoading } = useFetchMaintenanceTickets(unifiedPage, 10, {
    search: debouncedUnifiedSearch || undefined,
    priority: unifiedPriority || undefined,
    status: unifiedStatus || undefined,
  })

  // 2. Split state - MY TICKETS
  const [myPage, setMyPage] = useState(1)
  const [mySearch, setMySearch] = useState('')
  const [myPriority, setMyPriority] = useState('')
  const debouncedMySearch = useDebounce(mySearch, 400)
  const { data: myData, isLoading: myLoading } = useFetchMaintenanceTickets(myPage, 5, {
    search: debouncedMySearch || undefined,
    priority: myPriority || undefined,
    assignedTo: 'ME',
  })

  // 3. Split state - OPEN TICKETS
  const [openPage, setOpenPage] = useState(1)
  const [openSearch, setOpenSearch] = useState('')
  const [openPriority, setOpenPriority] = useState('')
  const debouncedOpenSearch = useDebounce(openSearch, 400)
  const { data: openData, isLoading: openLoading } = useFetchMaintenanceTickets(openPage, 5, {
    search: debouncedOpenSearch || undefined,
    priority: openPriority || undefined,
    assignedTo: 'OTHERS',
    status: 'open',
  })

  // 4. Split state - RESOLVED TICKETS
  const [resolvedPage, setResolvedPage] = useState(1)
  const [resolvedSearch, setResolvedSearch] = useState('')
  const [resolvedPriority, setResolvedPriority] = useState('')
  const debouncedResolvedSearch = useDebounce(resolvedSearch, 400)
  const { data: resolvedData, isLoading: resolvedLoading } = useFetchMaintenanceTickets(resolvedPage, 5, {
    search: debouncedResolvedSearch || undefined,
    priority: resolvedPriority || undefined,
    status: 'resolved',
  })

  const handleDelete = () => {
    if (!deletingId) return
    deleteTicket.mutate(deletingId, {
      onSuccess: () => {
        success('Ticket deleted', 'Maintenance ticket has been removed.')
        setDeletingId(null)
      },
      onError: (err: any) => {
        error('Failed to delete ticket', err?.response?.data?.message)
        setDeletingId(null)
      },
    })
  }

  const handleAction = (ticket: any, action: 'edit' | 'assign' | 'status' | 'details') => {
    setSelectedTicket(ticket)
    if (action === 'edit') setShowEditDialog(true)
    if (action === 'assign') setShowAssignDialog(true)
    if (action === 'status') setShowStatusDialog(true)
    if (action === 'details') setShowDetailsSheet(true)
  }

  return (
    <div className="flex-1 space-y-6 p-4 md:p-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-foreground tracking-tight">Maintenance Tickets</h1>
          <p className="text-sm text-muted-foreground mt-2">
            Manage equipment and facility maintenance requests
          </p>
        </div>
        <Button
          onClick={() => setShowCreateDialog(true)}
          className="gap-2 bg-gradient-to-r from-primary to-accent text-white cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Create Ticket
        </Button>
      </div>

      {isAdmin ? (
        // UNIFIED ADMIN LAYOUT
        <>
          <MaintenanceFilters
            search={unifiedSearch}
            onSearchChange={setUnifiedSearch}
            priority={unifiedPriority}
            onPriorityChange={setUnifiedPriority}
            status={unifiedStatus}
            onStatusChange={setUnifiedStatus}
            onClear={() => {
              setUnifiedSearch('')
              setUnifiedPriority('')
              setUnifiedStatus('')
            }}
          />

          <MaintenanceTable
            tickets={unifiedData?.data || []}
            isLoading={unifiedLoading}
            onEdit={(t) => handleAction(t, 'edit')}
            onAssign={(t) => handleAction(t, 'assign')}
            onStatusChange={(t) => handleAction(t, 'status')}
            onDelete={(id) => setDeletingId(id)}
            onShowDetails={(t) => handleAction(t, 'details')}
            isAdmin={isAdmin}
          />

          {unifiedData && unifiedData.totalPages > 1 && (
            <div className="flex items-center justify-between mt-4">
              <p className="text-sm text-muted-foreground">
                Page {unifiedData.currentPage} of {unifiedData.totalPages}
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  disabled={unifiedPage === 1}
                  onClick={() => setUnifiedPage(unifiedPage - 1)}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  disabled={unifiedPage === unifiedData.totalPages}
                  onClick={() => setUnifiedPage(unifiedPage + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </>
      ) : (
        // TECH STACKED LAYOUT (My Tickets vs Open Tickets vs Resolved Tickets)
        <div className="space-y-8">
          {/* 1. MY TICKETS */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Wrench className="w-5 h-5 text-primary" />
              <h2 className="text-xl font-bold text-foreground">My Tickets</h2>
              <span className="bg-primary/10 text-primary text-xs font-semibold px-2 py-0.5 rounded-full dark:bg-primary/20">
                {myData?.totalTickets ?? 0}
              </span>
            </div>

            <MaintenanceFilters
              search={mySearch}
              onSearchChange={setMySearch}
              priority={myPriority}
              onPriorityChange={setMyPriority}
              status=""
              onStatusChange={() => { }}
              onClear={() => {
                setMySearch('')
                setMyPriority('')
              }}
            />

            <Card className="card-elevated border-primary/20 bg-gradient-to-b from-primary/5 to-transparent">
              <CardContent className="pt-6">
                <MaintenanceTable
                  tickets={myData?.data || []}
                  isLoading={myLoading}
                  onEdit={(t) => handleAction(t, 'edit')}
                  onAssign={(t) => handleAction(t, 'assign')}
                  onStatusChange={(t) => handleAction(t, 'status')}
                  onDelete={(id) => setDeletingId(id)}
                  onShowDetails={(t) => handleAction(t, 'details')}
                  isAdmin={isAdmin}
                />

                {myData && myData.totalPages > 1 && (
                  <div className="flex items-center justify-between mt-4">
                    <p className="text-xs text-muted-foreground">
                      Page {myData.currentPage} of {myData.totalPages}
                    </p>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={myPage === 1}
                        onClick={() => setMyPage(myPage - 1)}
                      >
                        Previous
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={myPage === myData.totalPages}
                        onClick={() => setMyPage(myPage + 1)}
                      >
                        Next
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* 2. OPEN TICKETS */}
          <div className="space-y-4 pt-4 border-t border-border/60">
            <div className="flex items-center gap-2">
              <Wrench className="w-5 h-5 text-muted-foreground" />
              <h2 className="text-xl font-bold text-foreground">Open Tickets</h2>
              <span className="bg-muted text-muted-foreground text-xs font-semibold px-2 py-0.5 rounded-full">
                {openData?.totalTickets ?? 0}
              </span>
            </div>

            <MaintenanceFilters
              search={openSearch}
              onSearchChange={setOpenSearch}
              priority={openPriority}
              onPriorityChange={setOpenPriority}
              status=""
              onStatusChange={() => { }}
              onClear={() => {
                setOpenSearch('')
                setOpenPriority('')
              }}
            />

            <Card className="card-elevated border-border/60">
              <CardContent className="pt-6">
                <MaintenanceTable
                  tickets={openData?.data || []}
                  isLoading={openLoading}
                  onEdit={(t) => handleAction(t, 'edit')}
                  onAssign={(t) => handleAction(t, 'assign')}
                  onStatusChange={(t) => handleAction(t, 'status')}
                  onDelete={(id) => setDeletingId(id)}
                  onShowDetails={(t) => handleAction(t, 'details')}
                  isAdmin={isAdmin}
                />

                {openData && openData.totalPages > 1 && (
                  <div className="flex items-center justify-between mt-4">
                    <p className="text-xs text-muted-foreground">
                      Page {openData.currentPage} of {openData.totalPages}
                    </p>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={openPage === 1}
                        onClick={() => setOpenPage(openPage - 1)}
                      >
                        Previous
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={openPage === openData.totalPages}
                        onClick={() => setOpenPage(openPage + 1)}
                      >
                        Next
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* 3. RESOLVED TICKETS */}
          <div className="space-y-4 pt-4 border-t border-border/60">
            <div className="flex items-center gap-2">
              <Wrench className="w-5 h-5 text-muted-foreground" />
              <h2 className="text-xl font-bold text-foreground">Resolved Tickets</h2>
              <span className="bg-muted text-muted-foreground text-xs font-semibold px-2 py-0.5 rounded-full">
                {resolvedData?.totalTickets ?? 0}
              </span>
            </div>

            <MaintenanceFilters
              search={resolvedSearch}
              onSearchChange={setResolvedSearch}
              priority={resolvedPriority}
              onPriorityChange={setResolvedPriority}
              status=""
              onStatusChange={() => { }}
              onClear={() => {
                setResolvedSearch('')
                setResolvedPriority('')
              }}
            />

            <Card className="card-elevated border-border/60">
              <CardContent className="pt-6">
                <MaintenanceTable
                  tickets={resolvedData?.data || []}
                  isLoading={resolvedLoading}
                  onEdit={(t) => handleAction(t, 'edit')}
                  onAssign={(t) => handleAction(t, 'assign')}
                  onStatusChange={(t) => handleAction(t, 'status')}
                  onDelete={(id) => setDeletingId(id)}
                  onShowDetails={(t) => handleAction(t, 'details')}
                  isAdmin={isAdmin}
                />

                {resolvedData && resolvedData.totalPages > 1 && (
                  <div className="flex items-center justify-between mt-4">
                    <p className="text-xs text-muted-foreground">
                      Page {resolvedData.currentPage} of {resolvedData.totalPages}
                    </p>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={resolvedPage === 1}
                        onClick={() => setResolvedPage(resolvedPage - 1)}
                      >
                        Previous
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={resolvedPage === resolvedData.totalPages}
                        onClick={() => setResolvedPage(resolvedPage + 1)}
                      >
                        Next
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* CREATE TICKET DIALOG */}
      {showCreateDialog && (
        <CreateTicketDialog
          open={showCreateDialog}
          onOpenChange={setShowCreateDialog}
        />
      )}

      {/* EDIT TICKET DIALOG */}
      {showEditDialog && selectedTicket && (
        <EditTicketDialog
          ticket={selectedTicket}
          open={showEditDialog}
          onOpenChange={setShowEditDialog}
        />
      )}

      {/* ASSIGN TICKET DIALOG */}
      {showAssignDialog && selectedTicket && (
        <AssignTicketDialog
          ticket={selectedTicket}
          open={showAssignDialog}
          onOpenChange={setShowAssignDialog}
        />
      )}

      {/* UPDATE STATUS DIALOG */}
      {showStatusDialog && selectedTicket && (
        <UpdateStatusDialog
          ticket={selectedTicket}
          open={showStatusDialog}
          onOpenChange={setShowStatusDialog}
        />
      )}

      {/* DETAILS SHEET */}
      {showDetailsSheet && selectedTicket && (
        <MaintenanceDetailsSheet
          ticket={selectedTicket}
          open={showDetailsSheet}
          onOpenChange={setShowDetailsSheet}
        />
      )}

      {/* DELETE CONFIRMATION */}
      <DeleteConfirmationDialog
        open={!!deletingId}
        onOpenChange={(open) => !open && setDeletingId(null)}
        onConfirm={handleDelete}
        title="Delete Maintenance Ticket"
        description="Are you sure you want to delete this ticket? This action cannot be undone."
        isLoading={deleteTicket.isPending}
      />
    </div>
  )
}
