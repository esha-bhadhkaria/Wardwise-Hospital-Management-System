'use client'

import { useState, useEffect } from 'react'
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
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useCreateTask } from '@/hooks/useTaskMutations'
import { useAuth } from '@/hooks/useAuth'
import { Loader2 } from 'lucide-react'
import { patientService } from '@/services/patient.service'

const createTaskSchema = z.object({
  taskTitle: z.string().min(1, 'Task title is required'),
  description: z.string().min(1, 'Description is required'),
  priority: z.enum(['normal', 'medium', 'emergency']),
  status: z.enum(['pending', 'in-progress', 'completed', 'cancelled']),
  ward: z.string().min(1, 'Ward is required'),
  roomNumber: z.string().optional(),
  patientId: z.string().optional(),
  patientName: z.string().optional(),
  assignedToName: z.string().min(1, 'Assign to name is required'),
  assignedToStaffId: z.string().min(1, 'Staff ID is required'),
  assignedToRole: z.string().min(1, 'Role is required'),
})

type CreateTaskForm = z.infer<typeof createTaskSchema>

interface CreateTaskDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CreateTaskDialog({
  open,
  onOpenChange,
}: CreateTaskDialogProps) {
  const { user } = useAuth()
  const createTask = useCreateTask()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const form = useForm<CreateTaskForm>({
    resolver: zodResolver(createTaskSchema),
    defaultValues: {
      taskTitle: '',
      description: '',
      priority: 'normal',
      status: 'pending',
      ward: '',
      roomNumber: '',
      patientId: '',
      patientName: '',
      assignedToName: '',
      assignedToStaffId: '',
      assignedToRole: 'nurse',
    },
  })

  const { setValue } = form
  const patientId = form.watch('patientId')

  useEffect(() => {
    if (!patientId || patientId.trim().length < 3) return
    const timer = setTimeout(async () => {
      try {
        const res = await patientService.lookupPatient(patientId.trim())
        if (res.success && res.data) {
          setValue('patientName', res.data.name)
          setValue('roomNumber', res.data.roomNumber)
          setValue('ward', res.data.ward)
        }
      } catch (err) {
        // Patient not found
      }
    }, 500)
    return () => clearTimeout(timer)
  }, [patientId, setValue])

  const onSubmit = async (data: CreateTaskForm) => {
    setIsSubmitting(true)
    try {
      await createTask.mutateAsync({
        taskTitle: data.taskTitle,
        description: data.description,
        priority: data.priority,
        status: data.status,
        ward: data.ward,
        roomNumber: data.roomNumber,
        patientId: data.patientId || undefined,
        patientName: data.patientName || undefined,
        assignedTo: {
          name: data.assignedToName,
          staffId: data.assignedToStaffId,
          role: data.assignedToRole,
        },
        assignedBy: {
          name: user?.name || '',
          staffId: user?.staffId || '',
          role: user?.role.name || '',
        },
      })
      form.reset()
      onOpenChange(false)
    } catch (error) {
      console.error('Error creating task:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Create New Task</DialogTitle>
          <DialogDescription>
            Add a new task to the system
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="max-h-[60vh] overflow-y-auto pr-2 space-y-4">
            {/* Task Title */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Task Title</label>
              <Input
                placeholder="e.g., Medicine round"
                {...form.register('taskTitle')}
              />
              {form.formState.errors.taskTitle && (
                <p className="text-xs text-red-600 dark:text-red-400">
                  {form.formState.errors.taskTitle.message}
                </p>
              )}
            </div>

            {/* Description */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Description</label>
              <Textarea
                placeholder="Detailed task description"
                {...form.register('description')}
                className="min-h-24"
              />
              {form.formState.errors.description && (
                <p className="text-xs text-red-600 dark:text-red-400">
                  {form.formState.errors.description.message}
                </p>
              )}
            </div>

            {/* Patient ID & Name */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Patient ID (Optional)</label>
                <Input
                  placeholder="e.g., PAT1001"
                  {...form.register('patientId')}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Patient Name (Optional)</label>
                <Input
                  placeholder="e.g., John Doe"
                  {...form.register('patientName')}
                  readOnly={!!patientId}
                  className={patientId ? "bg-muted cursor-not-allowed" : ""}
                />
              </div>
            </div>

            {/* Ward & Room */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Ward</label>
                <Input
                  placeholder="e.g., ICU"
                  {...form.register('ward')}
                  readOnly={!!patientId}
                  className={patientId ? "bg-muted cursor-not-allowed" : ""}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Room Number (Optional)</label>
                <Input
                  placeholder="e.g., A101"
                  {...form.register('roomNumber')}
                  readOnly={!!patientId}
                  className={patientId ? "bg-muted cursor-not-allowed" : ""}
                />
              </div>
            </div>

            {/* Assigned To */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Assign To</label>
              <Input
                placeholder="Staff name"
                {...form.register('assignedToName')}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Staff ID</label>
                <Input
                  placeholder="e.g., NUR101"
                  {...form.register('assignedToStaffId')}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Role</label>
                <Select
                  value={form.watch('assignedToRole')}
                  onValueChange={(value) =>
                    form.setValue('assignedToRole', value)
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="nurse">Nurse</SelectItem>
                    <SelectItem value="doctor">Doctor</SelectItem>
                    <SelectItem value="cleaner">Cleaner</SelectItem>
                    <SelectItem value="lab_technician">Lab Technician</SelectItem>
                    <SelectItem value="electrician">Electrician</SelectItem>
                    <SelectItem value="cook">Cook</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Priority & Status */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Priority</label>
                <Select
                  value={form.watch('priority')}
                  onValueChange={(value: any) =>
                    form.setValue('priority', value)
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="normal">Normal</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="emergency">Emergency</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Status</label>
                <Select
                  value={form.watch('status')}
                  onValueChange={(value: any) =>
                    form.setValue('status', value)
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="in-progress">In Progress</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Buttons */}
          <div className="flex justify-end gap-3 pt-4 border-t border-border">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="gap-2"
            >
              {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
              Create Task
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
