'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Download, Table as TableIcon, Activity } from 'lucide-react'
import { AuditLogsTable } from '@/components/audit-logs/audit-logs-table'
import { AuditLogsTimeline } from '@/components/audit-logs/audit-logs-timeline'
import { AuditLogsFilters } from '@/components/audit-logs/audit-logs-filters'
import { useFetchAuditLogs, useExportAuditLogs } from '@/hooks/useAuditLog'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useDebounce } from '@/hooks/useDebounce'
import { useAuth } from '@/hooks/useAuth'

export default function AuditLogsPage() {
  const { user } = useAuth()
  const isRoom = user?.role?.name === 'patient_room'

  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [module, setModule] = useState('')
  const [status, setStatus] = useState('')

  // View toggle state
  const [viewMode, setViewMode] = useState<'table' | 'timeline'>('table')

  const debouncedSearch = useDebounce(search, 400)

  const filters = {
    search: debouncedSearch || undefined,
    module: module || undefined,
    status: status || undefined,
  }

  const { data, isLoading } = useFetchAuditLogs(page, 10, filters, !isRoom)
  const exportLogs = useExportAuditLogs()

  const handleClearFilters = () => {
    setSearch('')
    setModule('')
    setStatus('')
    setPage(1)
  }

  const handleExport = async () => {
    try {
      const blob = await exportLogs.mutateAsync(filters)
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `audit-logs-${new Date().toISOString().split('T')[0]}.csv`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } catch (error) {
      console.error('[v0] Export failed:', error)
      alert('Failed to export logs')
    }
  }

  return (
    <div className="flex-1 space-y-6 p-4 md:p-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Audit Logs</h1>
          <p className="text-sm text-muted-foreground mt-2">
            Track all system activities and security events.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {/* View Toggle Group */}
          <div className="flex items-center border border-border rounded-lg overflow-hidden shrink-0">
            <Button
              variant={viewMode === 'table' ? 'default' : 'ghost'}
              size="sm"
              className="rounded-none h-9 gap-1.5"
              onClick={() => setViewMode('table')}
            >
              <TableIcon className="w-4 h-4" />
              Table
            </Button>
            <Button
              variant={viewMode === 'timeline' ? 'default' : 'ghost'}
              size="sm"
              className="rounded-none h-9 gap-1.5"
              onClick={() => setViewMode('timeline')}
            >
              <Activity className="w-4 h-4" />
              Timeline
            </Button>
          </div>

          <Button
            onClick={handleExport}
            variant="outline"
            className="gap-2 shrink-0"
            disabled={exportLogs.isPending}
          >
            <Download className="w-4 h-4" />
            Export
          </Button>
        </div>
      </div>

      <AuditLogsFilters
        search={search}
        onSearchChange={setSearch}
        module={module}
        onModuleChange={setModule}
        status={status}
        onStatusChange={setStatus}
        onClear={handleClearFilters}
      />

      <Card className="card-elevated">
        <CardHeader>
          <CardTitle>Activity Logs</CardTitle>
          <CardDescription>
            {data?.totalLogs ? `Showing ${data.count} of ${data.totalLogs} logs` : 'No logs found'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {viewMode === 'table' ? (
            <AuditLogsTable
              logs={data?.data || []}
              isLoading={isLoading}
            />
          ) : (
            <AuditLogsTimeline
              logs={data?.data || []}
            />
          )}

          {/* Pagination */}
          {data && data.totalPages > 1 && (
            <div className="flex items-center justify-between mt-6 pt-4 border-t border-border">
              <p className="text-sm text-muted-foreground">
                Page {data.currentPage} of {data.totalPages}
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  disabled={page === 1}
                  onClick={() => setPage(page - 1)}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  disabled={page === data.totalPages}
                  onClick={() => setPage(page + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
