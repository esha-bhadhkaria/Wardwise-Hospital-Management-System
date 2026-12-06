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

interface LabRequestFiltersProps {
  filters: {
    search?: string
    status?: string
    priority?: string
  }
  onFiltersChange: (filters: {
    search?: string
    status?: string
    priority?: string
  }) => void
}

export function LabRequestFilters({
  filters,
  onFiltersChange,
}: LabRequestFiltersProps) {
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

  const clearFilters = () => {
    onFiltersChange({
      search: undefined,
      status: undefined,
      priority: undefined,
    })
  }

  const hasActiveFilters =
    filters.search || filters.status || filters.priority

  return (
    <Card className="card-elevated">
      <CardContent className="pt-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end">
          <div className="flex-1">
            <label className="text-sm font-medium text-foreground mb-2 block">
              Search
            </label>
            <Input
              placeholder="Search by patient name, ID, or test type..."
              value={filters.search || ''}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="h-10"
            />
          </div>

          <div className="w-full md:w-40">
            <label className="text-sm font-medium text-foreground mb-2 block">
              Status
            </label>
            <Select
              value={filters.status || 'all'}
              onValueChange={handleStatusChange}
            >
              <SelectTrigger className="h-10">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="in-progress">In Progress</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="w-full md:w-40">
            <label className="text-sm font-medium text-foreground mb-2 block">
              Priority
            </label>
            <Select
              value={filters.priority || 'all'}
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