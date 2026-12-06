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

interface RoomFiltersProps {
  filters: {
    search?: string
    ward?: string
    roomType?: string
    occupancyStatus?: string
  }
  onFiltersChange: (filters: any) => void
}

export function RoomFilters({ filters, onFiltersChange }: RoomFiltersProps) {
  const handleSearchChange = (val: string) => {
    onFiltersChange({ ...filters, search: val || undefined })
  }

  const handleSelectChange = (key: string, val: string) => {
    onFiltersChange({ ...filters, [key]: val === 'all' ? undefined : val })
  }

  const handleClear = () => {
    onFiltersChange({
      search: undefined,
      ward: undefined,
      roomType: undefined,
      occupancyStatus: undefined,
    })
  }

  const hasActiveFilters =
    filters.search ||
    filters.ward ||
    filters.roomType ||
    filters.occupancyStatus

  return (
    <div className="flex flex-col gap-4 p-4 rounded-lg border border-border bg-card">
      <div className="flex flex-wrap items-center gap-4">
        {/* Search */}
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            value={filters.search || ''}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Search by room number..."
            className="pl-9 h-10 bg-background"
          />
        </div>

        {/* Ward */}
        <div className="w-[180px]">
          <Input
            value={filters.ward || ''}
            onChange={(e) => handleSelectChange('ward', e.target.value)}
            placeholder="Filter by ward..."
            className="h-10 bg-background"
          />
        </div>

        {/* Room Type */}
        <div className="w-[180px]">
          <Select
            value={filters.roomType || 'all'}
            onValueChange={(val) => handleSelectChange('roomType', val)}
          >
            <SelectTrigger className="h-10 bg-background">
              <SelectValue placeholder="Room Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="ICU">ICU</SelectItem>
              <SelectItem value="General">General</SelectItem>
              <SelectItem value="Private">Private</SelectItem>
              <SelectItem value="Semi-Private">Semi-Private</SelectItem>
              <SelectItem value="Emergency">Emergency</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Occupancy Status */}
        <div className="w-[180px]">
          <Select
            value={filters.occupancyStatus || 'all'}
            onValueChange={(val) => handleSelectChange('occupancyStatus', val)}
          >
            <SelectTrigger className="h-10 bg-background">
              <SelectValue placeholder="Occupancy Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Occupancies</SelectItem>
              <SelectItem value="available">Available</SelectItem>
              <SelectItem value="occupied">Occupied</SelectItem>
              <SelectItem value="maintenance">Maintenance</SelectItem>
            </SelectContent>
          </Select>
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
