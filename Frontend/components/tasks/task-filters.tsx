'use client'

import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { X } from 'lucide-react'

interface TaskFiltersProps {
  filters: {
    status?: string
    priority?: string
    search?: string
  }
  onFiltersChange: (filters: {
    status?: string
    priority?: string
    search?: string
  }) => void
}

export function TaskFilters({ filters, onFiltersChange }: TaskFiltersProps) {
  const handleClearFilters = () => {
    onFiltersChange({
      status: undefined,
      priority: undefined,
      search: undefined,
    })
  }

  const hasFilters =
    !!filters.status || !!filters.priority || !!filters.search

  return (
    <Card className="card-elevated p-4">
      <div className="space-y-4">

        {/* Search */}
        <div>
          <label className="text-sm font-medium text-foreground block mb-2">
            Search by title
          </label>
          <Input
            placeholder="Search tasks..."
            value={filters.search ?? ''}
            onChange={(e) =>
              onFiltersChange({
                ...filters,
                search: e.target.value || undefined,
              })
            }
          />
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

          {/* Status */}
          <div>
            <label className="text-sm font-medium text-foreground block mb-2">
              Status
            </label>

            <Select
              value={filters.status ?? 'all'}
              onValueChange={(value) =>
                onFiltersChange({
                  ...filters,
                  status: value === 'all' ? undefined : value,
                })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="All statuses" />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="in-progress">In Progress</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Priority */}
          <div>
            <label className="text-sm font-medium text-foreground block mb-2">
              Priority
            </label>

            <Select
              value={filters.priority ?? 'all'}
              onValueChange={(value) =>
                onFiltersChange({
                  ...filters,
                  priority: value === 'all' ? undefined : value,
                })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="All priorities" />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="all">All priorities</SelectItem>
                <SelectItem value="normal">Normal</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="emergency">Emergency</SelectItem>
              </SelectContent>
            </Select>
          </div>

        </div>

        {hasFilters && (
          <Button
            variant="outline"
            size="sm"
            onClick={handleClearFilters}
            className="gap-2"
          >
            <X className="w-4 h-4" />
            Clear Filters
          </Button>
        )}
      </div>
    </Card>
  )
}