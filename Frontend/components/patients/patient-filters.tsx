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

interface PatientFiltersProps {
  filters: {
    search?: string
    admissionStatus?: string
  }
  onFiltersChange: (filters: {
    search?: string
    admissionStatus?: string
  }) => void
}

export function PatientFilters({
  filters,
  onFiltersChange,
}: PatientFiltersProps) {
  const handleSearchChange = (value: string) => {
    onFiltersChange({
      ...filters,
      search: value || undefined,
    })
  }

  const handleStatusChange = (value: string) => {
    onFiltersChange({
      ...filters,
      admissionStatus: value === 'all' ? undefined : value,
    })
  }

  const clearFilters = () => {
    onFiltersChange({
      search: undefined,
      admissionStatus: undefined,
    })
  }

  const hasActiveFilters =
    !!filters.search || !!filters.admissionStatus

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
              placeholder="Search by name, ID, or room number..."
              value={filters.search ?? ''}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="h-10"
            />
          </div>

          {/* Admission Status */}
          <div className="w-full md:w-48">
            <label className="text-sm font-medium text-foreground mb-2 block">
              Admission Status
            </label>

            <Select
              value={filters.admissionStatus ?? 'all'}
              onValueChange={handleStatusChange}
            >
              <SelectTrigger className="h-10">
                <SelectValue placeholder="All Statuses" />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="admitted">Admitted</SelectItem>
                <SelectItem value="discharged">Discharged</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Clear Filters */}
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