'use client'

import { format } from 'date-fns'
import type { Task } from '@/services/task.service'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { MoreHorizontal, Edit2, Trash2, CheckCircle2, ClipboardList, Eye } from 'lucide-react'
import { useUpdateTask, useDeleteTask } from '@/hooks/useTaskMutations'
import { useAuth } from '@/hooks/useAuth'
import { EditTaskDialog } from './edit-task-dialog'
import { TaskDetailsSheet } from './task-details-sheet'
import { useState } from 'react'
import { DeleteConfirmationDialog } from '@/components/ui/delete-confirmation-dialog'
import { TableSkeleton } from '@/components/ui/loading-skeleton'
import { EmptyState } from '@/components/ui/empty-state'
import { useToast } from '@/components/providers/toast-provider'

interface TasksTableProps {
  tasks: Task[]
  onTaskUpdated: () => void
}

const priorityConfig = {
  normal: { label: 'Normal', color: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-200' },
  medium: { label: 'Medium', color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-200' },
  emergency: { label: 'Emergency', color: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-200' },
}

const statusConfig = {
  pending: { label: 'Pending', color: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-200' },
  'in-progress': { label: 'In Progress', color: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-200' },
  completed: { label: 'Completed', color: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-200' },
  cancelled: { label: 'Cancelled', color: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-200' },
}

export function TasksTable({ tasks, onTaskUpdated }: TasksTableProps) {
  const [selectedTask, setSelectedTask] = useState<Task | null>(null)
  const [viewingTask, setViewingTask] = useState<Task | null>(null)
  const [showEditDialog, setShowEditDialog] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const { user } = useAuth()
  const updateTask = useUpdateTask()
  const deleteTask = useDeleteTask()
  const { success, error } = useToast()

  const handleComplete = async (task: Task) => {
    await updateTask.mutateAsync({
      id: task._id,
      task: { status: 'completed' },
    })
    success('Task completed')
  }

  const handleDelete = () => {
    if (!deletingId) return
    deleteTask.mutate(deletingId, {
      onSuccess: () => {
        success('Task deleted')
        setDeletingId(null)
      },
      onError: (err: any) => {
        error('Failed to delete task', err?.response?.data?.message)
        setDeletingId(null)
      },
    })
  }

  const handleEdit = (task: Task) => {
    setSelectedTask(task)
    setShowEditDialog(true)
  }

  if (!tasks || tasks.length === 0) {
    return (
      <EmptyState
        icon={ClipboardList}
        title="No tasks found"
        description="Try adjusting your filters or create a new task."
      />
    )
  }

  return (
    <>
      <div className="border border-border rounded-lg overflow-x-auto w-full">
        <Table>
          <TableHeader>
            <TableRow className="border-b border-border">
              <TableHead className="h-12">Title</TableHead>
              <TableHead className="hidden md:table-cell">Patient</TableHead>
              <TableHead className="hidden md:table-cell">Ward / Room</TableHead>
              <TableHead>Assigned To</TableHead>
              <TableHead className="hidden sm:table-cell">Priority</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="hidden lg:table-cell">Created</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {tasks.map((task) => (
              <TableRow key={task._id} className="border-b border-border hover:bg-muted/50">
                <TableCell className="font-medium max-w-xs truncate">
                  {task.taskTitle}
                </TableCell>
                <TableCell className="hidden md:table-cell text-sm text-muted-foreground">
                  {(task as any).patientName || '—'}
                </TableCell>
                <TableCell className="hidden md:table-cell text-sm text-muted-foreground">
                  {task.roomNumber ? `${task.roomNumber}${task.ward ? ` - ${task.ward}` : ''}` : '—'}
                </TableCell>
                <TableCell className="text-sm">
                  {task.assignedTo?.name ?? '—'}
                </TableCell>
                <TableCell className="hidden sm:table-cell">
                  <Badge
                    variant="secondary"
                    className={`${priorityConfig[task.priority as keyof typeof priorityConfig].color} border-0`}
                  >
                    {priorityConfig[task.priority as keyof typeof priorityConfig].label}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge
                    variant="secondary"
                    className={`${statusConfig[task.status as keyof typeof statusConfig].color} border-0`}
                  >
                    {statusConfig[task.status as keyof typeof statusConfig].label}
                  </Badge>
                </TableCell>
                <TableCell className="hidden lg:table-cell text-sm text-muted-foreground">
                  {format(new Date(task.createdAt), 'MMM dd, yyyy')}
                </TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                      >
                        <MoreHorizontal className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Actions</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onClick={() => setViewingTask(task)}
                        className="gap-2 cursor-pointer"
                      >
                        <Eye className="w-4 h-4" />
                        Show Full Detail
                      </DropdownMenuItem>
                      {task.status !== 'completed' && (
                        <DropdownMenuItem
                          onClick={() => handleComplete(task)}
                          className="gap-2 cursor-pointer"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          Mark Complete
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuItem
                        onClick={() => handleEdit(task)}
                        className="gap-2 cursor-pointer"
                      >
                        <Edit2 className="w-4 h-4" />
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onClick={() => setDeletingId(task._id)}
                        className="gap-2 cursor-pointer text-red-600 dark:text-red-400"
                      >
                        <Trash2 className="w-4 h-4" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Edit Dialog */}
      {selectedTask && (
        <EditTaskDialog
          task={selectedTask}
          open={showEditDialog}
          onOpenChange={setShowEditDialog}
        />
      )}

      {/* Details Sheet */}
      {viewingTask && (
        <TaskDetailsSheet
          task={viewingTask}
          open={!!viewingTask}
          onOpenChange={(open) => !open && setViewingTask(null)}
        />
      )}

      <DeleteConfirmationDialog
        open={!!deletingId}
        onOpenChange={(open) => !open && setDeletingId(null)}
        onConfirm={handleDelete}
        title="Delete Task"
        description="Are you sure you want to delete this task?"
        isLoading={deleteTask.isPending}
      />
    </>
  )
}
