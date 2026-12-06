'use client'

import { useForm } from 'react-hook-form'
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
import { useChangePassword } from '@/hooks/useUser'
import { useToast } from '@/components/providers/toast-provider'
import { Loader2 } from 'lucide-react'

const passwordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(6, 'New password must be at least 6 characters'),
  confirmPassword: z.string().min(1, 'Please confirm your new password'),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
})

type PasswordFormData = z.infer<typeof passwordSchema>

interface ChangePasswordDialogProps {
  staffId: string
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ChangePasswordDialog({ staffId, open, onOpenChange }: ChangePasswordDialogProps) {
  const changePassword = useChangePassword()
  const { success, error } = useToast()

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<PasswordFormData>({
    resolver: zodResolver(passwordSchema),
  })

  const onSubmit = async (data: PasswordFormData) => {
    try {
      await changePassword.mutateAsync({
        staffId,
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      })
      success('Password changed successfully')
      reset()
      onOpenChange(false)
    } catch (err: any) {
      error('Failed to change password', err?.response?.data?.message ?? 'Please try again.')
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Change User Password</DialogTitle>
          <DialogDescription>
            Change the password for user ID: <span className="font-mono text-xs">{staffId}</span>
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Current Password</label>
            <Input
              type="password"
              placeholder="••••••••"
              {...register('currentPassword')}
              className="h-10"
            />
            {errors.currentPassword && (
              <p className="text-xs text-red-600 dark:text-red-400">{errors.currentPassword.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">New Password</label>
            <Input
              type="password"
              placeholder="••••••••"
              {...register('newPassword')}
              className="h-10"
            />
            {errors.newPassword && (
              <p className="text-xs text-red-600 dark:text-red-400">{errors.newPassword.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Confirm New Password</label>
            <Input
              type="password"
              placeholder="••••••••"
              {...register('confirmPassword')}
              className="h-10"
            />
            {errors.confirmPassword && (
              <p className="text-xs text-red-600 dark:text-red-400">{errors.confirmPassword.message}</p>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-border">
            <Button
              type="button"
              variant="outline"
              onClick={() => { reset(); onOpenChange(false) }}
              disabled={changePassword.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={changePassword.isPending}
              className="gap-2"
            >
              {changePassword.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
              Change Password
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
