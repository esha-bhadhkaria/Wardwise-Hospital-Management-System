'use client'

import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { X } from 'lucide-react'

interface MaintenanceFiltersProps {
  search: string
  onSearchChange: (value: string) => void
  priority: string
  onPriorityChange: (value: string) => void
  status: string
  onStatusChange: (value: string) => void
  onClear: () => void
}

export function MaintenanceFilters({
  search,
  onSearchChange,
  priority,
  onPriorityChange,
  status,
  onStatusChange,
  onClear,
}: MaintenanceFiltersProps) {
  return (
    <div className="flex gap-4 mb-6 flex-wrap items-end">
      <div className="flex-1 min-w-xs">
        <label className="text-sm font-medium text-foreground mb-2 block">
          Search
        </label>
        <Input
          placeholder="Search by equipment name or location..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className="h-10"
        />
      </div>

      <div className="w-40">
        <label className="text-sm font-medium text-foreground mb-2 block">
          Priority
        </label>
        <Select value={priority || 'all'} onValueChange={(value) => onPriorityChange(value === 'all' ? '' : value)}>
          <SelectTrigger className="h-10">
            <SelectValue placeholder="All Priorities" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Priorities</SelectItem>
            <SelectItem value="low">Low</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="high">High</SelectItem>
            <SelectItem value="critical">Critical</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="w-40">
        <label className="text-sm font-medium text-foreground mb-2 block">
          Status
        </label>
        <Select value={status || 'all'} onValueChange={(value) => onStatusChange(value === 'all' ? '' : value)}>
          <SelectTrigger className="h-10">
            <SelectValue placeholder="All Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="open">Open</SelectItem>
            <SelectItem value="in-progress">In Progress</SelectItem>
            <SelectItem value="resolved">Resolved</SelectItem>
            <SelectItem value="closed">Closed</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Button
        variant="outline"
        size="sm"
        onClick={onClear}
        className="h-10"
      >
        <X className="w-4 h-4 mr-2" />
        Clear Filters
      </Button>
    </div>
  )
}
