'use client'

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Badge } from '@/components/ui/badge'
import type { UserRecord } from '@/services/user.service'
import { format } from 'date-fns'

interface UserDetailsSheetProps {
  user: UserRecord
  open: boolean
  onOpenChange: (open: boolean) => void
}

const roleStyles: Record<string, string> = {
  admin: 'bg-red-100 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-200',
  doctor: 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-200',
  nurse: 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-200',
  supervisor: 'bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-900/30 dark:text-purple-200',
  cleaner: 'bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-900/30 dark:text-orange-200',
  lab_technician: 'bg-cyan-100 text-cyan-800 border-cyan-200 dark:bg-cyan-900/30 dark:text-cyan-200',
  electrician: 'bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-200',
  cook: 'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-200',
  patient_room: 'bg-slate-100 text-slate-800 border-slate-200 dark:bg-slate-900/30 dark:text-slate-200',
}

const statusStyles: Record<string, string> = {
  active: 'bg-green-100 text-green-800 border-green-300 dark:bg-green-900/30 dark:text-green-200',
  inactive: 'bg-gray-100 text-gray-800 border-gray-300 dark:bg-gray-900/30 dark:text-gray-200',
  suspended: 'bg-red-100 text-red-800 border-red-300 dark:bg-red-900/30 dark:text-red-200',
}

export function UserDetailsSheet({ user, open, onOpenChange }: UserDetailsSheetProps) {
  const safeDate = (dateStr?: string) => {
    if (!dateStr) return '—'
    try {
      return format(new Date(dateStr), 'PPP p')
    } catch {
      return '—'
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:w-96 max-h-screen overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Staff details</SheetTitle>
          <SheetDescription>
            Credentials, system access, and ward profile details.
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-6 mt-6">
          {/* Header Info */}
          <div>
            <h2 className="text-xl font-bold text-foreground">{user.name}</h2>
            <p className="text-sm text-muted-foreground font-mono mt-0.5">
              Staff ID: <span className="font-semibold text-foreground">{user.staffId}</span>
            </p>
            <div className="flex gap-2 mt-2">
              <Badge className={`capitalize ${roleStyles[user.role?.name] ?? ''}`}>
                {user.role?.name ? user.role.name.replace('_', ' ') : '—'}
              </Badge>
              <Badge className={`capitalize ${statusStyles[user.status] ?? ''}`}>
                {user.status}
              </Badge>
            </div>
          </div>

          {/* Profile particulars */}
          <div className="space-y-4">
            <h3 className="font-semibold text-foreground text-sm">Account Information</h3>
            <div className="space-y-3 text-sm">
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wide">Email Address</p>
                <p className="font-medium mt-0.5">{user.email}</p>
              </div>
              
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wide">Assigned Ward</p>
                <p className="font-medium mt-0.5">{user.assignedWard || 'Global / Unassigned'}</p>
              </div>

              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wide">Registration Date</p>
                <p className="font-medium mt-0.5">{safeDate(user.createdAt)}</p>
              </div>

              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wide">Last Updated</p>
                <p className="font-medium mt-0.5">{safeDate(user.updatedAt)}</p>
              </div>
            </div>
          </div>

          {/* Permissions section */}
          {user.role?.permissions && user.role.permissions.length > 0 && (
            <div className="space-y-3 pt-4 border-t border-border">
              <h3 className="font-semibold text-foreground text-sm">Granted Permissions</h3>
              <div className="flex flex-wrap gap-1.5">
                {user.role.permissions.map((perm) => (
                  <Badge key={perm} variant="outline" className="text-[10px] capitalize font-mono py-0.5 px-2 bg-muted/20 border-border/70 text-muted-foreground">
                    {perm.replace(/_/g, ' ')}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}
