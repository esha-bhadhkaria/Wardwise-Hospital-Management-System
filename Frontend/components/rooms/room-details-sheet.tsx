'use client'

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Badge } from '@/components/ui/badge'
import { Tablet, Monitor, User, CheckCircle } from 'lucide-react'

interface RoomDetailsSheetProps {
  room: {
    _id: string
    roomNumber: string
    ward: string
    floor: number
    roomType: string
    bedCount: number
    occupancyStatus: 'available' | 'occupied' | 'maintenance'
    devices?: {
      patientTerminal: boolean
      smartMonitor: boolean
    }
    currentPatients?: Array<{
      _id: string
      name: string
      patientId: string
      bedNumber: string
    }>
    createdAt?: string
    updatedAt?: string
  }
  open: boolean
  onOpenChange: (open: boolean) => void
}

const statusColors: Record<string, string> = {
  available: 'bg-green-100 text-green-800 border-green-300 dark:bg-green-900/30 dark:text-green-200',
  occupied: 'bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-900/30 dark:text-blue-200',
  maintenance: 'bg-red-100 text-red-800 border-red-300 dark:bg-red-900/30 dark:text-red-200',
}

export function RoomDetailsSheet({ room, open, onOpenChange }: RoomDetailsSheetProps) {
  // Generate list of beds
  const beds = []
  for (let i = 1; i <= room.bedCount; i++) {
    const bedName = `Bed ${i}`
    const occupant = room.currentPatients?.find((p) => p.bedNumber === bedName)
    beds.push({
      bedName,
      occupant,
    })
  }

  const availableBeds = room.bedCount - (room.currentPatients?.length || 0)

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:w-96 max-h-screen overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Room Details</SheetTitle>
          <SheetDescription>
            Detailed capacity, equipment, and occupancy of Room {room.roomNumber}.
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-6 mt-6">
          {/* Room Header details */}
          <div>
            <h2 className="text-xl font-bold text-foreground">Room {room.roomNumber}</h2>
            <p className="text-xs text-muted-foreground capitalize mt-0.5">
              Ward: {room.ward} | Floor {room.floor}
            </p>
            <div className="flex gap-2 mt-2">
              <Badge variant="outline">{room.roomType}</Badge>
              <Badge className={`capitalize ${statusColors[room.occupancyStatus] ?? ''}`}>
                {room.occupancyStatus}
              </Badge>
            </div>
          </div>

          {/* Device indicators */}
          <div className="space-y-2 pt-4 border-t border-border">
            <h3 className="font-semibold text-foreground text-sm">Installed Hardware</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className={`p-3 rounded-lg border flex items-center gap-3 ${room.devices?.patientTerminal ? 'border-primary/20 bg-primary/5 text-primary' : 'border-border text-muted-foreground'}`}>
                <Tablet className="w-5 h-5" />
                <div className="text-xs">
                  <p className="font-medium text-foreground">Patient Terminal</p>
                  <p>{room.devices?.patientTerminal ? 'Active' : 'Not installed'}</p>
                </div>
              </div>
              <div className={`p-3 rounded-lg border flex items-center gap-3 ${room.devices?.smartMonitor ? 'border-secondary/20 bg-secondary/5 text-secondary' : 'border-border text-muted-foreground'}`}>
                <Monitor className="w-5 h-5" />
                <div className="text-xs">
                  <p className="font-medium text-foreground">Smart Monitor</p>
                  <p>{room.devices?.smartMonitor ? 'Active' : 'Not installed'}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Occupancy stats panel */}
          <div className="grid grid-cols-2 gap-4 p-4 rounded-xl border border-border bg-card">
            <div className="text-center border-r border-border">
              <p className="text-[10px] text-muted-foreground uppercase tracking-wide">Total Beds</p>
              <p className="text-lg font-bold text-foreground mt-1">{room.bedCount}</p>
            </div>
            <div className="text-center">
              <p className="text-[10px] text-muted-foreground uppercase tracking-wide">Available Beds</p>
              <p className={`text-lg font-bold mt-1 ${availableBeds > 0 ? 'text-green-600' : 'text-red-500'}`}>
                {availableBeds}
              </p>
            </div>
          </div>

          {/* Bed allocation list */}
          <div className="space-y-3 pt-4 border-t border-border">
            <h3 className="font-semibold text-foreground text-sm">Bed-by-Bed Layout</h3>
            <div className="space-y-2">
              {beds.map((bed, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-3 rounded-lg border border-border bg-card hover:bg-muted/30 transition-colors"
                >
                  <span className="font-mono text-sm font-semibold text-foreground">{bed.bedName}</span>
                  {bed.occupant ? (
                    <div className="flex items-center gap-2 text-right">
                      <div className="text-xs">
                        <p className="font-medium text-foreground">{bed.occupant.name}</p>
                        <p className="text-[10px] text-muted-foreground">{bed.occupant.patientId}</p>
                      </div>
                      <div className="p-1 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600">
                        <User className="w-4 h-4" />
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-green-600">
                      <span className="text-xs font-medium">Available</span>
                      <CheckCircle className="w-4 h-4" />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
