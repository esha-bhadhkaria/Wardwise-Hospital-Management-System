'use client'

import { useState } from 'react'
import { usePatientRequests } from '@/hooks/usePatientRequest'
import { PatientRequestsTable } from '@/components/patient-requests/patient-requests-table'
import { PatientRequestFilters } from '@/components/patient-requests/patient-request-filters'
import { CreatePatientRequestDialog } from '@/components/patient-requests/create-patient-request-dialog'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Loader2, Plus, Clock } from 'lucide-react'
import { useDebounce } from '@/hooks/useDebounce'
import { useAuth } from '@/hooks/useAuth'

export default function PatientRequestsPage() {
  const { user } = useAuth()
  const role = user?.role?.name || ''
  const isKioskOrAdmin = role === 'admin' || role === 'supervisor' || role === 'patient_room'

  const [showCreateDialog, setShowCreateDialog] = useState(false)

  // 1. Unified state (Admin, Supervisor, Patient Room Terminal)
  const [unifiedPage, setUnifiedPage] = useState(1)
  const [unifiedFilters, setUnifiedFilters] = useState({
    search: undefined as string | undefined,
    status: undefined as string | undefined,
    priority: undefined as string | undefined,
    requestType: undefined as string | undefined,
  })
  const debouncedUnifiedSearch = useDebounce(unifiedFilters.search, 400)
  const { data: unifiedData, isLoading: unifiedLoading, error: unifiedError } = usePatientRequests({
    page: unifiedPage,
    limit: 10,
    ...unifiedFilters,
    search: debouncedUnifiedSearch,
  })

  // 2. Split state - ME (Nurse, Cleaner, Cook)
  const [myPage, setMyPage] = useState(1)
  const [myFilters, setMyFilters] = useState({
    search: undefined as string | undefined,
    status: undefined as string | undefined,
    priority: undefined as string | undefined,
    requestType: undefined as string | undefined,
  })
  const debouncedMySearch = useDebounce(myFilters.search, 400)
  const { data: myData, isLoading: myLoading, error: myError } = usePatientRequests({
    page: myPage,
    limit: 5,
    assignedTo: 'ME',
    ...myFilters,
    search: debouncedMySearch,
    enabled: !isKioskOrAdmin,
  })

  // 3. Split state - OTHERS (Nurse, Cleaner, Cook)
  const [otherPage, setOtherPage] = useState(1)
  const [otherFilters, setOtherFilters] = useState({
    search: undefined as string | undefined,
    status: undefined as string | undefined,
    priority: undefined as string | undefined,
    requestType: undefined as string | undefined,
  })
  const debouncedOtherSearch = useDebounce(otherFilters.search, 400)
  const { data: otherData, isLoading: otherLoading, error: otherError } = usePatientRequests({
    page: otherPage,
    limit: 5,
    assignedTo: 'OTHERS',
    ...otherFilters,
    search: debouncedOtherSearch,
    enabled: !isKioskOrAdmin,
  })

  return (
    <div className="flex-1 space-y-6 p-4 md:p-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-foreground tracking-tight">Patient Requests</h1>
          <p className="text-muted-foreground mt-2">
            Manage and track patient service requests
          </p>
        </div>
        {role !== 'patient_room' && (
          <Button
            onClick={() => setShowCreateDialog(true)}
            className="gap-2 bg-gradient-to-r from-primary to-accent text-white cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            New Request
          </Button>
        )}
      </div>

      {/* Create Request Dialog */}
      {showCreateDialog && (
        <CreatePatientRequestDialog
          open={showCreateDialog}
          onOpenChange={setShowCreateDialog}
        />
      )}

      {isKioskOrAdmin ? (
        // UNIFIED LAYOUT
        <>
          <PatientRequestFilters
            filters={unifiedFilters}
            onFiltersChange={setUnifiedFilters as any}
          />

          <Card className="card-elevated border-border/60">
            <CardHeader className="pb-3 border-b border-border/40">
              <CardTitle>All Requests</CardTitle>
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
                <div className="text-center py-12 text-sm text-red-500">Error loading requests.</div>
              ) : !unifiedData?.data?.length ? (
                <div className="text-center py-12 text-sm text-muted-foreground">No requests found.</div>
              ) : (
                <div>
                  <PatientRequestsTable requests={unifiedData.data} isLoading={unifiedLoading} />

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
        // SPLIT STACKED LAYOUT (My Assigned vs Other Requests)
        <div className="space-y-8">
          {/* Section 1: My Requests */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-primary" />
              <h2 className="text-xl font-bold text-foreground">My Requests</h2>
              <span className="bg-primary/10 text-primary text-xs font-semibold px-2 py-0.5 rounded-full dark:bg-primary/20">
                {myData?.totalRequests ?? 0}
              </span>
            </div>

            <PatientRequestFilters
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
                    <PatientRequestsTable requests={myData.data} isLoading={myLoading} />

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

          {/* Section 2: Other Requests */}
          <div className="space-y-4 pt-4 border-t border-border/60">
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-muted-foreground" />
              <h2 className="text-xl font-bold text-foreground">Other Requests</h2>
              <span className="bg-muted text-muted-foreground text-xs font-semibold px-2 py-0.5 rounded-full">
                {otherData?.totalRequests ?? 0}
              </span>
            </div>

            <PatientRequestFilters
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
                  <div className="text-center py-8 text-xs text-muted-foreground">No other requests found.</div>
                ) : (
                  <div>
                    <PatientRequestsTable requests={otherData.data} isLoading={otherLoading} />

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
