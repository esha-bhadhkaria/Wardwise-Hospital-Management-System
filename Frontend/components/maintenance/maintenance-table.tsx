'use client'

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu'
import { MoreHorizontal, Edit, Trash2, Eye, UserPlus, CheckSquare } from 'lucide-react'
import type { MaintenanceTicket } from '@/services/maintenance.service'
import { TableSkeleton } from '@/components/ui/loading-skeleton'
import { EmptyState } from '@/components/ui/empty-state'
import { Wrench } from 'lucide-react'

interface MaintenanceTableProps {
  tickets: MaintenanceTicket[]
  isLoading: boolean
  onEdit: (ticket: MaintenanceTicket) => void
  onAssign: (ticket: MaintenanceTicket) => void
  onStatusChange: (ticket: MaintenanceTicket) => void
  onDelete: (id: string) => void
  onShowDetails: (ticket: MaintenanceTicket) => void
  isAdmin?: boolean
}

const priorityColors: Record<string, string> = {
  low: 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-200',
  medium: 'bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-200',
  high: 'bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-900/30 dark:text-orange-200',
  critical: 'bg-red-100 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-200',
}

const statusColors: Record<string, string> = {
  open: 'bg-slate-100 text-slate-800 border-slate-200 dark:bg-slate-800 dark:text-slate-200',
  assigned: 'bg-indigo-100 text-indigo-800 border-indigo-200 dark:bg-indigo-900/30 dark:text-indigo-200',
  in_progress: 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-200',
  resolved: 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-200',
  closed: 'bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-900/30 dark:text-purple-200',
}

export function MaintenanceTable({
  tickets,
  isLoading,
  onEdit,
  onAssign,
  onStatusChange,
  onDelete,
  onShowDetails,
  isAdmin = false,
}: MaintenanceTableProps) {
  if (isLoading) return <TableSkeleton rows={5} cols={8} />

  if (tickets.length === 0) {
    return (
      <EmptyState
        icon={Wrench}
        title="No maintenance tickets found"
        description="Try adjusting your filters or raise a new ticket."
      />
    )
  }

  return (
    <div className="rounded-lg border border-border overflow-x-auto w-full">
      <Table>
        <TableHeader>
          <TableRow className="bg-card/50">
            <TableHead>Ticket ID</TableHead>
            <TableHead>Issue Type</TableHead>
            <TableHead>Description</TableHead>
            <TableHead>Ward / Room</TableHead>
            <TableHead>Priority</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Reported By</TableHead>
            <TableHead>Assigned To</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {tickets.map((ticket) => (
            <TableRow key={ticket._id} className="hover:bg-muted/50">
              <TableCell className="font-mono font-semibold">{ticket.ticketId}</TableCell>
              <TableCell className="font-medium">{ticket.issueType}</TableCell>
              <TableCell className="max-w-xs truncate" title={ticket.description}>
                {ticket.description}
              </TableCell>
              <TableCell className="font-mono">{ticket.roomNumber ? `${ticket.roomNumber}${ticket.ward ? ` - ${ticket.ward}` : ''}` : '—'}</TableCell>
              <TableCell>
                <Badge className={`capitalize ${priorityColors[ticket.priority] ?? ''}`}>
                  {ticket.priority}
                </Badge>
              </TableCell>
              <TableCell>
                <Badge className={`capitalize ${statusColors[ticket.status] ?? ''}`}>
                  {ticket.status.replace('_', ' ')}
                </Badge>
              </TableCell>
              <TableCell className="text-sm">
                {ticket.reportedBy?.name || '—'}
              </TableCell>
              <TableCell className="text-sm">
                {ticket.assignedTo?.name ? (
                  <div>
                    <p className="font-medium">{ticket.assignedTo.name}</p>
                    <p className="text-[10px] text-muted-foreground uppercase font-mono">{ticket.assignedTo.role}</p>
                  </div>
                ) : (
                  <span className="text-muted-foreground italic">Unassigned</span>
                )}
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
                      onClick={() => onShowDetails(ticket)}
                      className="flex items-center gap-2 cursor-pointer"
                    >
                      <Eye className="w-4 h-4" />
                      Show Full Detail
                    </DropdownMenuItem>
                    
                    {isAdmin && (
                      <DropdownMenuItem
                        onClick={() => onAssign(ticket)}
                        className="flex items-center gap-2 cursor-pointer text-blue-600 dark:text-blue-400"
                      >
                        <UserPlus className="w-4 h-4" />
                        Assign Ticket
                      </DropdownMenuItem>
                    )}

                    <DropdownMenuItem
                      onClick={() => onStatusChange(ticket)}
                      className="flex items-center gap-2 cursor-pointer text-green-600 dark:text-green-400"
                    >
                      <CheckSquare className="w-4 h-4" />
                      Update Status
                    </DropdownMenuItem>

                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={() => onEdit(ticket)}
                      className="flex items-center gap-2 cursor-pointer"
                    >
                      <Edit className="w-4 h-4" />
                      Edit
                    </DropdownMenuItem>
                    
                    {isAdmin && (
                      <DropdownMenuItem
                        onClick={() => onDelete(ticket._id)}
                        className="flex items-center gap-2 cursor-pointer text-red-600 dark:text-red-400"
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
  )
}
