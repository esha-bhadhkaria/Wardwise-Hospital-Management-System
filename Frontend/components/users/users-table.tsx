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
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu'
import { MoreHorizontal, Edit2, Trash2, KeyRound, Users, Eye } from 'lucide-react'
import type { UserRecord } from '@/services/user.service'
import { useDeleteUser } from '@/hooks/useUser'
import { useState } from 'react'
import { EditUserDialog } from './edit-user-dialog'
import { ChangePasswordDialog } from './change-password-dialog'
import { UserDetailsSheet } from './user-details-sheet'
import { DeleteConfirmationDialog } from '@/components/ui/delete-confirmation-dialog'
import { TableSkeleton } from '@/components/ui/loading-skeleton'
import { EmptyState } from '@/components/ui/empty-state'
import { useToast } from '@/components/providers/toast-provider'
import { useAuth } from '@/hooks/useAuth'
import { format } from 'date-fns'

interface UsersTableProps {
  users: UserRecord[]
  isLoading?: boolean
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

export function UsersTable({ users, isLoading }: UsersTableProps) {
  const { user: currentUser } = useAuth()
  const deleteUser = useDeleteUser()
  const { success, error } = useToast()
  const [editingUser, setEditingUser] = useState<UserRecord | null>(null)
  const [viewingUser, setViewingUser] = useState<UserRecord | null>(null)
  const [passwordTargetStaffId, setPasswordTargetStaffId] = useState<string | null>(null)
  const [deletingStaffId, setDeletingStaffId] = useState<string | null>(null)

  const isAdmin = currentUser?.role?.name === 'admin'

  const handleDelete = () => {
    if (!deletingStaffId) return
    deleteUser.mutate(deletingStaffId, {
      onSuccess: () => {
        success('User deleted')
        setDeletingStaffId(null)
      },
      onError: (err: any) => {
        error('Failed to delete user', err?.response?.data?.message)
        setDeletingStaffId(null)
      },
    })
  }

  if (isLoading) return <TableSkeleton rows={5} cols={7} />

  if (users.length === 0) {
    return (
      <EmptyState
        icon={Users}
        title="No users found"
        description="Try adjusting your filters or register a new user."
      />
    )
  }

  return (
    <>
      <div className="rounded-lg border border-border overflow-x-auto w-full">
        <Table>
          <TableHeader>
            <TableRow className="bg-card/50">
              <TableHead>Staff ID</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Assigned Ward</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Created At</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((user) => (
              <TableRow key={user._id} className="hover:bg-muted/50">
                <TableCell className="font-mono text-sm font-semibold">{user.staffId}</TableCell>
                <TableCell className="font-medium">{user.name}</TableCell>
                <TableCell className="text-sm">{user.email}</TableCell>
                <TableCell>
                  <Badge className={`capitalize ${roleStyles[user.role?.name] ?? ''}`}>
                    {user.role?.name ? user.role.name.replace('_', ' ') : '—'}
                  </Badge>
                </TableCell>
                <TableCell className="text-sm">
                  {user.assignedWard || <span className="text-muted-foreground text-xs">None</span>}
                </TableCell>
                <TableCell>
                  <Badge className={`capitalize ${statusStyles[user.status] ?? ''}`}>
                    {user.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {(() => {
                    try {
                      return format(new Date(user.createdAt), 'MMM dd, yyyy')
                    } catch {
                      return '—'
                    }
                  })()}
                </TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm">
                        <MoreHorizontal className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Actions</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onClick={() => setViewingUser(user)}
                        className="flex items-center gap-2 cursor-pointer"
                      >
                        <Eye className="w-4 h-4" />
                        Show Full Detail
                      </DropdownMenuItem>
                      {isAdmin && (
                        <>
                          <DropdownMenuItem
                            onClick={() => setEditingUser(user)}
                            className="flex items-center gap-2"
                          >
                            <Edit2 className="w-4 h-4" />
                            Edit details
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => setPasswordTargetStaffId(user.staffId)}
                            className="flex items-center gap-2"
                          >
                            <KeyRound className="w-4 h-4" />
                            Change password
                          </DropdownMenuItem>
                          {currentUser?.staffId !== user.staffId && (
                            <DropdownMenuItem
                              onClick={() => setDeletingStaffId(user.staffId)}
                              className="flex items-center gap-2 text-red-600 dark:text-red-400"
                            >
                              <Trash2 className="w-4 h-4" />
                              Delete user
                            </DropdownMenuItem>
                          )}
                        </>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {editingUser && (
        <EditUserDialog
          user={editingUser}
          open={!!editingUser}
          onOpenChange={(open) => !open && setEditingUser(null)}
        />
      )}

      {passwordTargetStaffId && (
        <ChangePasswordDialog
          staffId={passwordTargetStaffId}
          open={!!passwordTargetStaffId}
          onOpenChange={(open) => !open && setPasswordTargetStaffId(null)}
        />
      )}

      {viewingUser && (
        <UserDetailsSheet
          user={viewingUser}
          open={!!viewingUser}
          onOpenChange={(open) => !open && setViewingUser(null)}
        />
      )}

      <DeleteConfirmationDialog
        open={!!deletingStaffId}
        onOpenChange={(open) => !open && setDeletingStaffId(null)}
        onConfirm={handleDelete}
        title="Delete User"
        description="Are you sure you want to delete this user? This action cannot be undone."
        isLoading={deleteUser.isPending}
      />
    </>
  )
}
