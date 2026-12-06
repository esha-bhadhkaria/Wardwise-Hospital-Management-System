'use client'

import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Card, CardContent } from '@/components/ui/card'
import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface PatientRequestFiltersProps {
  filters: {
    search?: string
    status?: string
    priority?: string
    requestType?: string
  }
  onFiltersChange: (filters: {
    search?: string
    status?: string
    priority?: string
    requestType?: string
  }) => void
}

export function PatientRequestFilters({
  filters,
  onFiltersChange,
}: PatientRequestFiltersProps) {
  const handleSearchChange = (value: string) => {
    onFiltersChange({
      ...filters,
      search: value || undefined,
    })
  }

  const handleStatusChange = (value: string) => {
    onFiltersChange({
      ...filters,
      status: value === 'all' ? undefined : value,
    })
  }

  const handlePriorityChange = (value: string) => {
    onFiltersChange({
      ...filters,
      priority: value === 'all' ? undefined : value,
    })
  }

  const handleRequestTypeChange = (value: string) => {
    onFiltersChange({
      ...filters,
      requestType: value === 'all' ? undefined : value,
    })
  }

  const clearFilters = () => {
    onFiltersChange({
      search: undefined,
      status: undefined,
      priority: undefined,
      requestType: undefined,
    })
  }

  const hasActiveFilters =
    !!filters.search ||
    !!filters.status ||
    !!filters.priority ||
    !!filters.requestType

  return (
    <Card className="card-elevated">
      <CardContent className="pt-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end">
          {/* Search */}
          <div className="flex-1">
            <label className="text-sm font-medium text-foreground mb-2 block">
              Search
            </label>
            <Input
              placeholder="Search by patient name or room number..."
              value={filters.search ?? ''}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="h-10"
            />
          </div>

          {/* Status */}
          <div className="w-full md:w-40">
            <label className="text-sm font-medium text-foreground mb-2 block">
              Status
            </label>

            <Select
              value={filters.status ?? 'all'}
              onValueChange={handleStatusChange}
            >
              <SelectTrigger className="h-10">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="assigned">Assigned</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Priority */}
          <div className="w-full md:w-40">
            <label className="text-sm font-medium text-foreground mb-2 block">
              Priority
            </label>

            <Select
              value={filters.priority ?? 'all'}
              onValueChange={handlePriorityChange}
            >
              <SelectTrigger className="h-10">
                <SelectValue placeholder="All Priorities" />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="all">All Priorities</SelectItem>
                <SelectItem value="normal">Normal</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="emergency">Emergency</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Request Type */}
          <div className="w-full md:w-48">
            <label className="text-sm font-medium text-foreground mb-2 block">
              Request Type
            </label>

            <Select
              value={filters.requestType ?? 'all'}
              onValueChange={handleRequestTypeChange}
            >
              <SelectTrigger className="h-10">
                <SelectValue placeholder="All Types" />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="cleaning">Cleaning</SelectItem>
                <SelectItem value="food_water">Food & Water</SelectItem>
                <SelectItem value="medicine">Medicine</SelectItem>
                <SelectItem value="wheelchair">Wheelchair</SelectItem>
                <SelectItem value="nurse_assistance">
                  Nurse Assistance
                </SelectItem>
                <SelectItem value="emergency">Emergency</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Clear */}
          {hasActiveFilters && (
            <Button
              variant="outline"
              size="sm"
              onClick={clearFilters}
              className="gap-2"
            >
              <X className="w-4 h-4" />
              Clear
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}