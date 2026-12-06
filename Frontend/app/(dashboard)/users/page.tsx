'use client'

import { useState } from 'react'
import { useUsers } from '@/hooks/useUser'
import { UsersTable } from '@/components/users/users-table'
import { UserFilters } from '@/components/users/user-filters'
import { CreateUserDialog } from '@/components/users/create-user-dialog'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Loader2, UserPlus } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { useDebounce } from '@/hooks/useDebounce'
import { TableSkeleton } from '@/components/ui/loading-skeleton'

export default function UsersPage() {
  const { user: currentUser } = useAuth()
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)
  const [filters, setFilters] = useState({
    search: undefined as string | undefined,
    role: undefined as string | undefined,
    status: undefined as string | undefined,
    assignedWard: undefined as string | undefined,
  })
  const [showCreateDialog, setShowCreateDialog] = useState(false)

  const isAdmin = currentUser?.role?.name === 'admin'

  const debouncedSearch = useDebounce(filters.search, 400)

  const { data, isLoading, error } = useUsers({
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
          <h1 className="text-3xl font-bold text-foreground">User Management</h1>
          <p className="text-muted-foreground mt-2">
            Manage hospital staff credentials, ward assignments, and roles
          </p>
        </div>
        {isAdmin && (
          <Button
            onClick={() => setShowCreateDialog(true)}
            className="gap-2 bg-gradient-to-r from-primary to-accent text-white"
          >
            <UserPlus className="w-4 h-4" />
            Register User
          </Button>
        )}
      </div>

      {/* Create User Dialog */}
      {showCreateDialog && (
        <CreateUserDialog
          open={showCreateDialog}
          onOpenChange={setShowCreateDialog}
        />
      )}

      {/* Filters */}
      <UserFilters
        filters={filters}
        onFiltersChange={(newFilters) => {
          setFilters(newFilters)
          setPage(1)
        }}
      />

      {/* Users Card Table */}
      <Card className="card-elevated">
        <CardHeader>
          <CardTitle>System Users</CardTitle>
          <CardDescription>
            {data?.totalUsers ? `Showing ${data.count} of ${data.totalUsers} registered staff` : 'No staff found'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <TableSkeleton rows={5} cols={7} />
          ) : error ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <p className="text-sm font-medium text-red-600 dark:text-red-400">Failed to load staff</p>
                <p className="text-xs text-muted-foreground mt-1">Please try again later</p>
              </div>
            </div>
          ) : data?.data && data.data.length > 0 ? (
            <>
              <UsersTable users={data.data} isLoading={isLoading} />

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
                <p className="text-sm font-medium text-foreground">No staff members found</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Register your first user to populate the directory
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
