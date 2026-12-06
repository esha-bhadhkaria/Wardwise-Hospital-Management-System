'use client'

import { useState } from 'react'
import { useRooms } from '@/hooks/useRoom'
import { RoomsTable } from '@/components/rooms/rooms-table'
import { RoomFilters } from '@/components/rooms/room-filters'
import { CreateRoomDialog } from '@/components/rooms/create-room-dialog'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Loader2, Plus } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'

export default function RoomsPage() {
  const { user } = useAuth()
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)
  const [filters, setFilters] = useState({
    search: undefined as string | undefined,
    ward: undefined as string | undefined,
    roomType: undefined as string | undefined,
    occupancyStatus: undefined as string | undefined,
  })
  const [showCreateDialog, setShowCreateDialog] = useState(false)

  const isSupervisorOrAdmin =
    user?.role?.name === 'admin' || user?.role?.name === 'supervisor'

  const { data, isLoading, error } = useRooms({
    page,
    limit,
    ...filters,
  })

  return (
    <div className="flex-1 space-y-6 p-4 md:p-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Rooms</h1>
          <p className="text-muted-foreground mt-2">
            Manage hospital rooms, wards, bed capacities, and devices
          </p>
        </div>
        {isSupervisorOrAdmin && (
          <Button
            onClick={() => setShowCreateDialog(true)}
            className="gap-2 bg-gradient-to-r from-primary to-accent text-white"
          >
            <Plus className="w-4 h-4" />
            Add Room
          </Button>
        )}
      </div>

      {/* Create Room Dialog */}
      {showCreateDialog && (
        <CreateRoomDialog
          open={showCreateDialog}
          onOpenChange={setShowCreateDialog}
        />
      )}

      {/* Filters */}
      <RoomFilters
        filters={filters}
        onFiltersChange={(newFilters) => {
          setFilters(newFilters)
          setPage(1)
        }}
      />

      {/* Rooms Card Table */}
      <Card className="card-elevated">
        <CardHeader>
          <CardTitle>Hospital Rooms</CardTitle>
          <CardDescription>
            {data?.totalRooms ? `Showing ${data.count} of ${data.totalRooms} rooms` : 'No rooms found'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="flex flex-col items-center gap-4">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
                <p className="text-sm text-muted-foreground">Loading rooms...</p>
              </div>
            </div>
          ) : error ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <p className="text-sm font-medium text-red-600 dark:text-red-400">Failed to load rooms</p>
                <p className="text-xs text-muted-foreground mt-1">Please try again later</p>
              </div>
            </div>
          ) : data?.data && data.data.length > 0 ? (
            <>
              <RoomsTable rooms={data.data} isLoading={isLoading} />

              {/* Pagination */}
              <div className="flex items-center justify-between mt-4 pt-4 border-t border-border">
                <p className="text-xs text-muted-foreground">
                  Page {page} of {data.totalPages}
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(Math.max(1, page - 1))}
                    disabled={page === 1}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(Math.min(data.totalPages, page + 1))}
                    disabled={page === data.totalPages}
                  >
                    Next
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <p className="text-sm font-medium text-foreground">No rooms found</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Create your first room to get started
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
