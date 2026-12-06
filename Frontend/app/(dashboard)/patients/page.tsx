'use client'

import { useState } from 'react'
import { usePatients } from '@/hooks/usePatient'
import { PatientsTable } from '@/components/patients/patients-table'
import { PatientFilters } from '@/components/patients/patient-filters'
import { CreatePatientDialog } from '@/components/patients/create-patient-dialog'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Loader2, Plus } from 'lucide-react'
import { useDebounce } from '@/hooks/useDebounce'
import { TableSkeleton } from '@/components/ui/loading-skeleton'

export default function PatientsPage() {
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)
  const [filters, setFilters] = useState({
    search: undefined as string | undefined,
    admissionStatus: undefined as string | undefined,
  })
  const [showCreateDialog, setShowCreateDialog] = useState(false)

  const debouncedSearch = useDebounce(filters.search, 400)

  const { data, isLoading, error } = usePatients({
    page,
    limit,
    ...filters,
    search: debouncedSearch,
  })

  return (
    <div className="flex-1 space-y-6 p-4 md:p-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Patients</h1>
          <p className="text-muted-foreground mt-2">
            Manage and track all patient information
          </p>
        </div>
        <Button
          onClick={() => setShowCreateDialog(true)}
          className="gap-2 bg-gradient-to-r from-primary to-accent text-white"
        >
          <Plus className="w-4 h-4" />
          Add Patient
        </Button>
      </div>

      {/* Create Patient Dialog */}
      {showCreateDialog && (
        <CreatePatientDialog
          open={showCreateDialog}
          onOpenChange={setShowCreateDialog}
        />
      )}

      {/* Filters */}
      <PatientFilters
        filters={filters}
        onFiltersChange={setFilters as any}
      />

      {/* Patients Table */}
      <Card className="card-elevated">
        <CardHeader>
          <CardTitle>All Patients</CardTitle>
          <CardDescription>
            {data?.totalPatients ? `Showing ${data.count} of ${data.totalPatients} patients` : 'No patients found'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <TableSkeleton rows={5} cols={7} />
          ) : error ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <p className="text-sm font-medium text-red-600 dark:text-red-400">Failed to load patients</p>
                <p className="text-xs text-muted-foreground mt-1">Please try again later</p>
              </div>
            </div>
          ) : data?.data && data.data.length > 0 ? (
            <>
              <PatientsTable patients={data.data} isLoading={isLoading} />

              {/* Pagination */}
              <div className="flex items-center justify-between mt-4 pt-4 border-t border-border">
                <p className="text-xs text-muted-foreground">
                  Page {page} of {data.totalPages}
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(Math.max(1, page - 1))}
                    disabled={page === 1}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(Math.min(data.totalPages, page + 1))}
                    disabled={page === data.totalPages}
                  >
                    Next
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <p className="text-sm font-medium text-foreground">No patients found</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Create your first patient to get started
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
