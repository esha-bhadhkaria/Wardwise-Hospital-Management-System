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
import { useUpdateUser } from '@/hooks/useUser'
import { useToast } from '@/components/providers/toast-provider'
import { Loader2 } from 'lucide-react'
import type { UserRecord } from '@/services/user.service'
import { useEffect } from 'react'

const userSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email address'),
  roleName: z.enum([
    'admin',
    'doctor',
    'nurse',
    'supervisor',
    'cleaner',
    'lab_technician',
    'electrician',
    'cook',
    'patient_room',
  ]),
  assignedWard: z.string().optional(),
  status: z.enum(['active', 'inactive', 'suspended']),
})

type UserFormData = z.infer<typeof userSchema>

interface EditUserDialogProps {
  user: UserRecord
  open: boolean
  onOpenChange: (open: boolean) => void
}

const rolePermissions: Record<string, string[]> = {
  admin: ['all'],
  doctor: ['patients:read', 'patients:write', 'lab:read', 'lab:write'],
  nurse: ['patients:read', 'tasks:read', 'tasks:write', 'requests:read', 'requests:write'],
  supervisor: ['patients:read', 'tasks:read', 'tasks:write', 'maintenance:read', 'maintenance:write'],
  cleaner: ['tasks:read', 'tasks:write'],
  lab_technician: ['lab:read', 'lab:write'],
  electrician: ['maintenance:read', 'maintenance:write'],
  cook: ['requests:read', 'requests:write'],
  patient_room: ['requests:write'],
}

export function EditUserDialog({ user, open, onOpenChange }: EditUserDialogProps) {
  const updateUser = useUpdateUser()
  const { success, error } = useToast()

  const {
    register,
    handleSubmit,
    formState: { errors },
    control,
    reset,
  } = useForm<UserFormData>({
    resolver: zodResolver(userSchema),
    defaultValues: {
      name: user.name,
      email: user.email,
      roleName: user.role?.name,
      assignedWard: user.assignedWard || '',
      status: user.status as any,
    },
  })

  useEffect(() => {
    if (user) {
      reset({
        name: user.name,
        email: user.email,
        roleName: user.role?.name,
        assignedWard: user.assignedWard || '',
        status: user.status as any,
      })
    }
  }, [user, reset])

  const onSubmit = async (data: UserFormData) => {
    try {
      await updateUser.mutateAsync({
        staffId: user.staffId,
        user: {
          name: data.name,
          email: data.email,
          role: {
            name: data.roleName,
            permissions: rolePermissions[data.roleName] || [],
          },
          assignedWard: data.assignedWard || undefined,
          status: data.status,
        },
      })
      success('User updated', 'User details updated successfully.')
      onOpenChange(false)
    } catch (err: any) {
      error('Failed to update user', err?.response?.data?.message ?? 'Please try again.')
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Edit User Profile</DialogTitle>
          <DialogDescription>
            Update profile details, role, status, and ward assignments
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Staff ID</label>
            <Input
              value={user.staffId}
              disabled
              className="h-10 bg-muted cursor-not-allowed"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Name</label>
            <Input
              placeholder="Full name"
              {...register('name')}
              className="h-10"
            />
            {errors.name && (
              <p className="text-xs text-red-600 dark:text-red-400">{errors.name.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Email</label>
            <Input
              type="email"
              placeholder="name@wardwise.com"
              {...register('email')}
              className="h-10"
            />
            {errors.email && (
              <p className="text-xs text-red-600 dark:text-red-400">{errors.email.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Role</label>
              <Controller
                name="roleName"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className="h-10">
                      <SelectValue placeholder="Select role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="admin">Admin</SelectItem>
                      <SelectItem value="doctor">Doctor</SelectItem>
                      <SelectItem value="nurse">Nurse</SelectItem>
                      <SelectItem value="supervisor">Supervisor</SelectItem>
                      <SelectItem value="cleaner">Cleaner</SelectItem>
                      <SelectItem value="lab_technician">Lab Technician</SelectItem>
                      <SelectItem value="electrician">Electrician</SelectItem>
                      <SelectItem value="cook">Cook</SelectItem>
                      <SelectItem value="patient_room">Patient Room</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Status</label>
              <Controller
                name="status"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className="h-10">
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                      <SelectItem value="suspended">Suspended</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Assigned Ward (Optional)</label>
            <Input
              placeholder="e.g., General Ward A"
              {...register('assignedWard')}
              className="h-10"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-border">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={updateUser.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={updateUser.isPending}
              className="gap-2"
            >
              {updateUser.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
              Save Changes
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
