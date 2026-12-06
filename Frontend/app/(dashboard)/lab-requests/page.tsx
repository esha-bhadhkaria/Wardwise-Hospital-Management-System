'use client'

import { useState } from 'react'
import { useLabRequests } from '@/hooks/useLabRequest'
import { LabRequestsTable } from '@/components/lab-requests/lab-requests-table'
import { LabRequestFilters } from '@/components/lab-requests/lab-request-filters'
import { CreateLabRequestDialog } from '@/components/lab-requests/create-lab-request-dialog'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Loader2, Plus, FlaskConical } from 'lucide-react'
import { useDebounce } from '@/hooks/useDebounce'
import { useAuth } from '@/hooks/useAuth'

export default function LabRequestsPage() {
  const { user } = useAuth()
  const role = user?.role?.name || ''

  const allowedRoles = ['admin', 'supervisor', 'doctor', 'nurse', 'lab_technician']
  if (user && !allowedRoles.includes(role)) {
    return (
      <div className="flex-1 p-8 flex flex-col items-center justify-center space-y-4">
        <h1 className="text-2xl font-bold text-red-600">Access Denied</h1>
        <p className="text-muted-foreground font-medium">You do not have permission to view this module.</p>
      </div>
    )
  }

  const isKioskOrAdmin = role === 'admin' || role === 'supervisor' || role === 'patient_room'

  const [showCreateDialog, setShowCreateDialog] = useState(false)

  // 1. Unified state (Admin, Supervisor)
  const [unifiedPage, setUnifiedPage] = useState(1)
  const [unifiedFilters, setUnifiedFilters] = useState({
    search: undefined as string | undefined,
    status: undefined as string | undefined,
    priority: undefined as string | undefined,
  })
  const debouncedUnifiedSearch = useDebounce(unifiedFilters.search, 400)
  const { data: unifiedData, isLoading: unifiedLoading, error: unifiedError } = useLabRequests({
    page: unifiedPage,
    limit: 10,
    ...unifiedFilters,
    search: debouncedUnifiedSearch,
  })

  // 2. Split state - ME (Doctor, Nurse, Lab Tech)
  const [myPage, setMyPage] = useState(1)
  const [myFilters, setMyFilters] = useState({
    search: undefined as string | undefined,
    status: undefined as string | undefined,
    priority: undefined as string | undefined,
  })
  const debouncedMySearch = useDebounce(myFilters.search, 400)
  const { data: myData, isLoading: myLoading, error: myError } = useLabRequests({
    page: myPage,
    limit: 5,
    assignedTo: 'ME',
    ...myFilters,
    search: debouncedMySearch,
  })

  // 3. Split state - OTHERS (Doctor, Nurse, Lab Tech)
  const [otherPage, setOtherPage] = useState(1)
  const [otherFilters, setOtherFilters] = useState({
    search: undefined as string | undefined,
    status: undefined as string | undefined,
    priority: undefined as string | undefined,
  })
  const debouncedOtherSearch = useDebounce(otherFilters.search, 400)
  const { data: otherData, isLoading: otherLoading, error: otherError } = useLabRequests({
    page: otherPage,
    limit: 5,
    assignedTo: 'OTHERS',
    ...otherFilters,
    search: debouncedOtherSearch,
  })

  return (
    <div className="flex-1 space-y-6 p-4 md:p-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-foreground tracking-tight">Lab Requests</h1>
          <p className="text-muted-foreground mt-2">
            Manage and track laboratory test requests
          </p>
        </div>
        {role !== 'nurse' && role !== 'patient_room' && (
          <Button
            onClick={() => setShowCreateDialog(true)}
            className="gap-2 bg-gradient-to-r from-primary to-accent text-white cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            New Lab Request
          </Button>
        )}
      </div>

      {/* Create Lab Request Dialog */}
      {showCreateDialog && (
        <CreateLabRequestDialog
          open={showCreateDialog}
          onOpenChange={setShowCreateDialog}
        />
      )}

      {isKioskOrAdmin ? (
        // UNIFIED LAYOUT
        <>
          <LabRequestFilters
            filters={unifiedFilters}
            onFiltersChange={setUnifiedFilters as any}
          />

          <Card className="card-elevated border-border/60">
            <CardHeader className="pb-3 border-b border-border/40">
              <CardTitle>All Lab Requests</CardTitle>
              <CardDescription>
                {unifiedData?.totalRequests ? `Showing ${unifiedData.count} of ${unifiedData.totalRequests} requests` : 'No requests found'}
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              {unifiedLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                </div>
              ) : unifiedError ? (
                <div className="text-center py-12 text-sm text-red-500">Error loading lab requests.</div>
              ) : !unifiedData?.data?.length ? (
                <div className="text-center py-12 text-sm text-muted-foreground">No requests found.</div>
              ) : (
                <div>
                  <LabRequestsTable requests={unifiedData.data} isLoading={unifiedLoading} />

                  <div className="flex items-center justify-between mt-6 pt-6 border-t border-border/40">
                    <div className="text-xs text-muted-foreground">
                      Page {unifiedPage} of {unifiedData.totalPages}
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setUnifiedPage(Math.max(1, unifiedPage - 1))}
                        disabled={unifiedPage === 1}
                      >
                        Previous
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setUnifiedPage(Math.min(unifiedData.totalPages, unifiedPage + 1))}
                        disabled={unifiedPage === unifiedData.totalPages}
                      >
                        Next
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </>
      ) : (
        // SPLIT STACKED LAYOUT (My Lab Requests vs Other Lab Requests)
        <div className="space-y-8">
          {/* Section 1: My Lab Requests */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <FlaskConical className="w-5 h-5 text-primary" />
              <h2 className="text-xl font-bold text-foreground">My Lab Requests</h2>
              <span className="bg-primary/10 text-primary text-xs font-semibold px-2 py-0.5 rounded-full dark:bg-primary/20">
                {myData?.totalRequests ?? 0}
              </span>
            </div>

            <LabRequestFilters
              filters={myFilters}
              onFiltersChange={setMyFilters as any}
            />

            <Card className="card-elevated border-primary/20 bg-gradient-to-b from-primary/5 to-transparent">
              <CardContent className="pt-6">
                {myLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="w-6 h-6 animate-spin text-primary" />
                  </div>
                ) : myError ? (
                  <div className="text-center py-8 text-xs text-red-500">Error loading your requests.</div>
                ) : !myData?.data?.length ? (
                  <div className="text-center py-8 text-xs text-muted-foreground">No requests assigned to you.</div>
                ) : (
                  <div>
                    <LabRequestsTable requests={myData.data} isLoading={myLoading} />

                    <div className="flex items-center justify-between mt-4 pt-4 border-t border-border/30">
                      <div className="text-[10px] text-muted-foreground">
                        Page {myData.currentPage} of {myData.totalPages}
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-8 text-xs"
                          onClick={() => setMyPage(Math.max(1, myPage - 1))}
                          disabled={myPage === 1}
                        >
                          Previous
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-8 text-xs"
                          onClick={() => setMyPage(Math.min(myData.totalPages, myPage + 1))}
                          disabled={myPage === myData.totalPages}
                        >
                          Next
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Section 2: Other Lab Requests */}
          <div className="space-y-4 pt-4 border-t border-border/60">
            <div className="flex items-center gap-2">
              <FlaskConical className="w-5 h-5 text-muted-foreground" />
              <h2 className="text-xl font-bold text-foreground">Other Lab Requests</h2>
              <span className="bg-muted text-muted-foreground text-xs font-semibold px-2 py-0.5 rounded-full">
                {otherData?.totalRequests ?? 0}
              </span>
            </div>

            <LabRequestFilters
              filters={otherFilters}
              onFiltersChange={setOtherFilters as any}
            />

            <Card className="card-elevated border-border/60">
              <CardContent className="pt-6">
                {otherLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
                  </div>
                ) : otherError ? (
                  <div className="text-center py-8 text-xs text-red-500">Error loading other requests.</div>
                ) : !otherData?.data?.length ? (
                  <div className="text-center py-8 text-xs text-muted-foreground">No other lab requests found.</div>
                ) : (
                  <div>
                    <LabRequestsTable requests={otherData.data} isLoading={otherLoading} />

                    <div className="flex items-center justify-between mt-4 pt-4 border-t border-border/30">
                      <div className="text-[10px] text-muted-foreground">
                        Page {otherData.currentPage} of {otherData.totalPages}
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-8 text-xs"
                          onClick={() => setOtherPage(Math.max(1, otherPage - 1))}
                          disabled={otherPage === 1}
                        >
                          Previous
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-8 text-xs"
                          onClick={() => setOtherPage(Math.min(otherData.totalPages, otherPage + 1))}
                          disabled={otherPage === otherData.totalPages}
                        >
                          Next
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  )
}
