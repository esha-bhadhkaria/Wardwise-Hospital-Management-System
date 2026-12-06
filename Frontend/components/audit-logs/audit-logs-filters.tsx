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

interface AuditLogsFiltersProps {
  search: string
  onSearchChange: (value: string) => void
  module: string
  onModuleChange: (value: string) => void
  status: string
  onStatusChange: (value: string) => void
  onClear: () => void
}

export function AuditLogsFilters({
  search,
  onSearchChange,
  module,
  onModuleChange,
  status,
  onStatusChange,
  onClear,
}: AuditLogsFiltersProps) {
  return (
    <div className="flex gap-4 mb-6 flex-wrap items-end">
      <div className="flex-1 min-w-xs">
        <label className="text-sm font-medium text-foreground mb-2 block">
          Search by user or action
        </label>
        <Input
          placeholder="Search logs..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className="h-10"
        />
      </div>

      <div className="w-40">
        <label className="text-sm font-medium text-foreground mb-2 block">
          Module
        </label>
        <Select value={module || 'all'} onValueChange={(value) => onModuleChange(value === 'all' ? '' : value)}>
          <SelectTrigger className="h-10">
            <SelectValue placeholder="All Modules" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Modules</SelectItem>
            <SelectItem value="patients">Patients</SelectItem>
            <SelectItem value="lab-requests">Lab Requests</SelectItem>
            <SelectItem value="patient-requests">Patient Requests</SelectItem>
            <SelectItem value="maintenance">Maintenance</SelectItem>
            <SelectItem value="inventory">Inventory</SelectItem>
            <SelectItem value="users">Users</SelectItem>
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
            <SelectItem value="success">Success</SelectItem>
            <SelectItem value="failure">Failure</SelectItem>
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
