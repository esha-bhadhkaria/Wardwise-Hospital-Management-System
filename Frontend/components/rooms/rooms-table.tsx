'use client'

import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { MoreHorizontal, Edit2, Trash2, Home, Monitor, Tablet, Eye } from 'lucide-react'
import type { RoomRecord } from '@/services/room.service'
import { useDeleteRoom } from '@/hooks/useRoom'
import { useState } from 'react'
import { EditRoomDialog } from './edit-room-dialog'
import { RoomDetailsSheet } from './room-details-sheet'
import { DeleteConfirmationDialog } from '@/components/ui/delete-confirmation-dialog'
import { TableSkeleton } from '@/components/ui/loading-skeleton'
import { EmptyState } from '@/components/ui/empty-state'
import { useToast } from '@/components/providers/toast-provider'
import { useAuth } from '@/hooks/useAuth'

interface RoomsTableProps {
  rooms: RoomRecord[]
  isLoading?: boolean
}

const occupancyStyles: Record<string, string> = {
  available: 'bg-green-100 text-green-800 border-green-300 dark:bg-green-900/30 dark:text-green-200',
  occupied: 'bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-900/30 dark:text-blue-200',
  maintenance: 'bg-yellow-100 text-yellow-800 border-yellow-300 dark:bg-yellow-900/30 dark:text-yellow-200',
}

export function RoomsTable({ rooms, isLoading }: RoomsTableProps) {
  const { user } = useAuth()
  const deleteRoom = useDeleteRoom()
  const { success, error } = useToast()
  const [editingRoom, setEditingRoom] = useState<RoomRecord | null>(null)
  const [viewingRoom, setViewingRoom] = useState<RoomRecord | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const isAdmin = user?.role?.name === 'admin'
  const isSupervisorOrAdmin = isAdmin || user?.role?.name === 'supervisor'

  const handleDelete = () => {
    if (!deletingId) return
    deleteRoom.mutate(deletingId, {
      onSuccess: () => {
        success('Room deleted')
        setDeletingId(null)
      },
      onError: (err: any) => {
        error('Failed to delete room', err?.response?.data?.message)
        setDeletingId(null)
      },
    })
  }

  if (isLoading) return <TableSkeleton rows={5} cols={8} />

  if (rooms.length === 0) {
    return (
      <EmptyState
        icon={Home}
        title="No rooms found"
        description="Try adjusting your filters or add a new room."
      />
    )
  }

  return (
    <>
      <div className="rounded-lg border border-border overflow-x-auto w-full">
        <Table>
          <TableHeader>
            <TableRow className="bg-card/50">
              <TableHead>Room Number</TableHead>
              <TableHead>Ward</TableHead>
              <TableHead>Floor</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Beds</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Current Patient</TableHead>
              <TableHead>Devices</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rooms.map((room) => (
              <TableRow key={room._id} className="hover:bg-muted/50">
                <TableCell className="font-semibold">{room.roomNumber}</TableCell>
                <TableCell>{room.ward}</TableCell>
                <TableCell>{room.floor}</TableCell>
                <TableCell>
                  <Badge variant="outline">{room.roomType}</Badge>
                </TableCell>
                <TableCell>{room.bedCount}</TableCell>
                <TableCell>
                  <Badge className={`capitalize ${occupancyStyles[room.occupancyStatus] ?? ''}`}>
                    {room.occupancyStatus}
                  </Badge>
                </TableCell>
                <TableCell className="text-sm">
                  {room.currentPatients && room.currentPatients.length > 0 ? (
                    <div className="space-y-0.5">
                      <p className="font-medium text-foreground">{room.currentPatients.length} Occupant(s)</p>
                      <p className="text-xs text-muted-foreground truncate max-w-[180px]" title={room.currentPatients.map((p: any) => p.name).join(', ')}>
                        {room.currentPatients.map((p: any) => p.name).join(', ')}
                      </p>
                    </div>
                  ) : (
                    <span className="text-xs text-muted-foreground">—</span>
                  )}
                </TableCell>
                <TableCell>
                  <div className="flex gap-2 text-muted-foreground">
                    {room.devices?.patientTerminal && (
                      <span title="Patient Terminal Enabled">
                        <Tablet className="w-4 h-4 text-primary" />
                      </span>
                    )}
                    {room.devices?.smartMonitor && (
                      <span title="Smart Monitor Enabled">
                        <Monitor className="w-4 h-4 text-secondary" />
                      </span>
                    )}
                    {!room.devices?.patientTerminal && !room.devices?.smartMonitor && (
                      <span className="text-xs">—</span>
                    )}
                  </div>
                </TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm">
                        <MoreHorizontal className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        onClick={() => setViewingRoom(room)}
                        className="flex items-center gap-2 cursor-pointer"
                      >
                        <Eye className="w-4 h-4" />
                        Show Full Detail
                      </DropdownMenuItem>
                      {isSupervisorOrAdmin && (
                        <DropdownMenuItem
                          onClick={() => setEditingRoom(room)}
                          className="flex items-center gap-2"
                        >
                          <Edit2 className="w-4 h-4" />
                          Edit Details
                        </DropdownMenuItem>
                      )}
                      {isAdmin && (
                        <DropdownMenuItem
                          onClick={() => setDeletingId(room._id)}
                          className="flex items-center gap-2 text-red-600 dark:text-red-400"
                        >
                          <Trash2 className="w-4 h-4" />
                          Delete
                        </DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {editingRoom && (
        <EditRoomDialog
          room={editingRoom}
          open={!!editingRoom}
          onOpenChange={(open) => !open && setEditingRoom(null)}
        />
      )}

      {viewingRoom && (
        <RoomDetailsSheet
          room={viewingRoom as any}
          open={!!viewingRoom}
          onOpenChange={(open) => !open && setViewingRoom(null)}
        />
      )}

      <DeleteConfirmationDialog
        open={!!deletingId}
        onOpenChange={(open) => !open && setDeletingId(null)}
        onConfirm={handleDelete}
        title="Delete Room"
        description="Are you sure you want to delete this room? This action cannot be undone."
        isLoading={deleteRoom.isPending}
      />
    </>
  )
}
