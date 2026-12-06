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
import { Switch } from '@/components/ui/switch'
import { useUpdateRoom } from '@/hooks/useRoom'
import { useToast } from '@/components/providers/toast-provider'
import { Loader2 } from 'lucide-react'
import type { RoomRecord } from '@/services/room.service'
import { useEffect } from 'react'

const roomSchema = z.object({
  roomNumber: z.string().min(1, 'Room number is required'),
  ward: z.string().min(1, 'Ward is required'),
  floor: z.coerce.number().min(0, 'Floor must be a non-negative number'),
  roomType: z.enum(['ICU', 'General', 'Private', 'Semi-Private', 'Emergency']),
  bedCount: z.coerce.number().min(1, 'Must have at least 1 bed'),
  occupancyStatus: z.enum(['available', 'occupied', 'maintenance']),
  patientTerminal: z.boolean(),
  smartMonitor: z.boolean(),
})

type RoomFormData = z.infer<typeof roomSchema>

interface EditRoomDialogProps {
  room: RoomRecord
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function EditRoomDialog({ room, open, onOpenChange }: EditRoomDialogProps) {
  const updateRoom = useUpdateRoom()
  const { success, error } = useToast()

  const {
    register,
    handleSubmit,
    formState: { errors },
    control,
    reset,
  } = useForm<RoomFormData>({
    resolver: zodResolver(roomSchema) as any,
    defaultValues: {
      roomNumber: room.roomNumber,
      ward: room.ward,
      floor: room.floor,
      roomType: room.roomType,
      bedCount: room.bedCount,
      occupancyStatus: room.occupancyStatus,
      patientTerminal: room.devices?.patientTerminal ?? false,
      smartMonitor: room.devices?.smartMonitor ?? false,
    },
  })

  // Update defaults when room object changes
  useEffect(() => {
    if (room) {
      reset({
        roomNumber: room.roomNumber,
        ward: room.ward,
        floor: room.floor,
        roomType: room.roomType,
        bedCount: room.bedCount,
        occupancyStatus: room.occupancyStatus,
        patientTerminal: room.devices?.patientTerminal ?? false,
        smartMonitor: room.devices?.smartMonitor ?? false,
      })
    }
  }, [room, reset])

  const onSubmit = async (data: RoomFormData) => {
    try {
      await updateRoom.mutateAsync({
        id: room._id,
        room: {
          roomNumber: data.roomNumber,
          ward: data.ward,
          floor: data.floor,
          roomType: data.roomType,
          bedCount: data.bedCount,
          occupancyStatus: data.occupancyStatus,
          devices: {
            patientTerminal: data.patientTerminal,
            smartMonitor: data.smartMonitor,
          },
        },
      })
      success('Room updated', 'Room details updated successfully.')
      onOpenChange(false)
    } catch (err: any) {
      error('Failed to update room', err?.response?.data?.message ?? 'Please try again.')
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Edit Room Details</DialogTitle>
          <DialogDescription>
            Update ward location, beds, occupancy, and devices
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Room Number</label>
              <Input
                placeholder="e.g., ICU-101"
                {...register('roomNumber')}
                className="h-10"
              />
              {errors.roomNumber && (
                <p className="text-xs text-red-600 dark:text-red-400">{errors.roomNumber.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Ward</label>
              <Input
                placeholder="e.g., A-Ward"
                {...register('ward')}
                className="h-10"
              />
              {errors.ward && (
                <p className="text-xs text-red-600 dark:text-red-400">{errors.ward.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Floor</label>
              <Input
                type="number"
                {...register('floor')}
                className="h-10"
              />
              {errors.floor && (
                <p className="text-xs text-red-600 dark:text-red-400">{errors.floor.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Bed Count</label>
              <Input
                type="number"
                {...register('bedCount')}
                className="h-10"
              />
              {errors.bedCount && (
                <p className="text-xs text-red-600 dark:text-red-400">{errors.bedCount.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Room Type</label>
              <Controller
                name="roomType"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className="h-10">
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ICU">ICU</SelectItem>
                      <SelectItem value="General">General</SelectItem>
                      <SelectItem value="Private">Private</SelectItem>
                      <SelectItem value="Semi-Private">Semi-Private</SelectItem>
                      <SelectItem value="Emergency">Emergency</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Occupancy Status</label>
            <Controller
              name="occupancyStatus"
              control={control}
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger className="h-10">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="available">Available</SelectItem>
                    <SelectItem value="occupied">Occupied</SelectItem>
                    <SelectItem value="maintenance">Maintenance</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          <div className="grid grid-cols-2 gap-4 pt-2">
            <div className="flex items-center justify-between p-3 rounded-lg border border-border bg-card">
              <div className="space-y-0.5">
                <label className="text-xs font-semibold">Patient Terminal</label>
                <p className="text-[10px] text-muted-foreground">Enable smart patient device</p>
              </div>
              <Controller
                name="patientTerminal"
                control={control}
                render={({ field }) => (
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                )}
              />
            </div>

            <div className="flex items-center justify-between p-3 rounded-lg border border-border bg-card">
              <div className="space-y-0.5">
                <label className="text-xs font-semibold">Smart Monitor</label>
                <p className="text-[10px] text-muted-foreground">Real-time health telemetry</p>
              </div>
              <Controller
                name="smartMonitor"
                control={control}
                render={({ field }) => (
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                )}
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-border">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={updateRoom.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={updateRoom.isPending}
              className="gap-2"
            >
              {updateRoom.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
              Save Changes
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
