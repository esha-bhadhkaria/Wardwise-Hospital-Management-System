'use client'

import { useEffect } from 'react'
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
import { useCreateRoom } from '@/hooks/useRoom'
import { useToast } from '@/components/providers/toast-provider'
import { Loader2 } from 'lucide-react'

const roomSchema = z.object({
  roomNumber: z.string().min(1, 'Room number is required'),
  ward: z.string().min(1, 'Ward is required'),
  floor: z.coerce.number().min(0, 'Floor must be a non-negative number'),
  roomType: z.enum(['ICU', 'General', 'Private', 'Semi-Private', 'Emergency']),
  bedCount: z.coerce.number().min(1, 'Must have at least 1 bed'),
  occupancyStatus: z.enum(['available', 'occupied', 'maintenance']),
  patientTerminal: z.boolean(),
  smartMonitor: z.boolean(),
  username: z.string().min(1, 'Terminal Username is required'),
  password: z.string().min(1, 'Terminal Password is required'),
})

type RoomFormData = z.infer<typeof roomSchema>

interface CreateRoomDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CreateRoomDialog({ open, onOpenChange }: CreateRoomDialogProps) {
  const createRoom = useCreateRoom()
  const { success, error } = useToast()

  const {
    register,
    handleSubmit,
    formState: { errors },
    control,
    reset,
    watch,
    setValue,
  } = useForm<RoomFormData>({
    resolver: zodResolver(roomSchema) as any,
    defaultValues: {
      roomNumber: '',
      ward: '',
      occupancyStatus: 'available',
      roomType: 'General',
      floor: 1,
      bedCount: 2,
      patientTerminal: false,
      smartMonitor: false,
      username: '',
      password: '',
    },
  })

  const roomNumber = watch('roomNumber')

  useEffect(() => {
    if (roomNumber) {
      setValue('username', `room_${roomNumber.toLowerCase().replace(/\s/g, '')}`)
    }
  }, [roomNumber, setValue])

  const onSubmit = async (data: RoomFormData) => {
    try {
      await createRoom.mutateAsync({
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
        username: data.username,
        password: data.password,
      })
      success('Room created', 'Room and terminal user have been registered successfully.')
      reset()
      onOpenChange(false)
    } catch (err: any) {
      error('Failed to create room', err?.response?.data?.message ?? 'Please try again.')
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Register New Room</DialogTitle>
          <DialogDescription>
            Add a new room to hospital ward management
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

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Terminal Username *</label>
              <Input
                placeholder="e.g. room_101"
                {...register('username')}
                className="h-10 font-mono"
              />
              {errors.username && (
                <p className="text-xs text-red-600 dark:text-red-400">{errors.username.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Terminal Password *</label>
              <Input
                type="password"
                placeholder="••••••••"
                {...register('password')}
                className="h-10 font-mono"
              />
              {errors.password && (
                <p className="text-xs text-red-600 dark:text-red-400">{errors.password.message}</p>
              )}
            </div>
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
              onClick={() => { reset(); onOpenChange(false) }}
              disabled={createRoom.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={createRoom.isPending}
              className="gap-2"
            >
              {createRoom.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
              Create Room
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
