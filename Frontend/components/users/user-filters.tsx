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
import { Search, X } from 'lucide-react'

interface UserFiltersProps {
  filters: {
    search?: string
    role?: string
    status?: string
    assignedWard?: string
  }
  onFiltersChange: (filters: any) => void
}

export function UserFilters({ filters, onFiltersChange }: UserFiltersProps) {
  const handleSearchChange = (val: string) => {
    onFiltersChange({ ...filters, search: val || undefined })
  }

  const handleSelectChange = (key: string, val: string) => {
    onFiltersChange({ ...filters, [key]: val === 'all' ? undefined : val })
  }

  const handleClear = () => {
    onFiltersChange({
      search: undefined,
      role: undefined,
      status: undefined,
      assignedWard: undefined,
    })
  }

  const hasActiveFilters =
    filters.search ||
    filters.role ||
    filters.status ||
    filters.assignedWard

  return (
    <div className="flex flex-col gap-4 p-4 rounded-lg border border-border bg-card">
      <div className="flex flex-wrap items-center gap-4">
        {/* Search */}
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            value={filters.search || ''}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Search by name, email, or staff ID..."
            className="pl-9 h-10 bg-background"
          />
        </div>

        {/* Role */}
        <div className="w-[180px]">
          <Select
            value={filters.role || 'all'}
            onValueChange={(val) => handleSelectChange('role', val)}
          >
            <SelectTrigger className="h-10 bg-background">
              <SelectValue placeholder="Role" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Roles</SelectItem>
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
        </div>

        {/* Status */}
        <div className="w-[180px]">
          <Select
            value={filters.status || 'all'}
            onValueChange={(val) => handleSelectChange('status', val)}
          >
            <SelectTrigger className="h-10 bg-background">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
              <SelectItem value="suspended">Suspended</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Assigned Ward */}
        <div className="w-[180px]">
          <Input
            value={filters.assignedWard || ''}
            onChange={(e) => handleSelectChange('assignedWard', e.target.value)}
            placeholder="Filter by ward..."
            className="h-10 bg-background"
          />
        </div>

        {/* Clear Filters */}
        {hasActiveFilters && (
          <Button
            variant="ghost"
            onClick={handleClear}
            className="h-10 px-3 text-muted-foreground hover:text-foreground gap-2"
          >
            <X className="w-4 h-4" />
            Clear
          </Button>
        )}
      </div>
    </div>
  )
}
