'use client'

import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { MoreHorizontal, Edit2, Trash2, Eye } from 'lucide-react'
import type { Patient } from '@/services/patient.service'
import { useDeletePatient } from '@/hooks/usePatient'
import { useState } from 'react'
import { EditPatientDialog } from './edit-patient-dialog'
import { PatientDetailsSheet } from './patient-details-sheet'
import { DeleteConfirmationDialog } from '@/components/ui/delete-confirmation-dialog'
import { TableSkeleton } from '@/components/ui/loading-skeleton'
import { EmptyState } from '@/components/ui/empty-state'
import { useToast } from '@/components/providers/toast-provider'
import { useAuth } from '@/hooks/useAuth'
import { Users } from 'lucide-react'

interface PatientsTableProps {
  patients: Patient[]
  isLoading?: boolean
  onEdit?: (patient: Patient) => void
}

const admissionStatusStyles = {
  admitted: 'bg-primary/20 text-primary border-primary/30',
  discharged: 'bg-gray-200 text-gray-800 border-gray-300',
  pending: 'bg-yellow-200 text-yellow-800 border-yellow-300',
}

function getGenderLabel(gender: string) {
  const map: Record<string, string> = {
    male: 'Male',
    female: 'Female',
    other: 'Other',
  }
  return map[gender?.toLowerCase()] ?? gender ?? '—'
}

export function PatientsTable({ patients, isLoading }: PatientsTableProps) {
  const { user } = useAuth()
  const deletePatient = useDeletePatient()
  const { success, error } = useToast()
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null)
  const [viewingPatient, setViewingPatient] = useState<Patient | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const isAdmin = user?.role?.name === 'admin'

  const handleDelete = () => {
    if (!deletingId) return
    deletePatient.mutate(deletingId, {
      onSuccess: () => {
        success('Patient deleted', 'The patient has been removed.')
        setDeletingId(null)
      },
      onError: (err: any) => {
        error('Failed to delete patient', err?.response?.data?.message ?? 'Please try again.')
        setDeletingId(null)
      },
    })
  }

  if (isLoading) return <TableSkeleton rows={5} cols={9} />

  if (patients.length === 0) {
    return (
      <EmptyState
        icon={Users}
        title="No patients found"
        description="Try adjusting your search or filters."
      />
    )
  }

  return (
    <>
      <div className="rounded-lg border border-border overflow-x-auto w-full">
        <Table>
          <TableHeader>
            <TableRow className="bg-card/50">
              <TableHead>Patient ID</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Age</TableHead>
              <TableHead>Gender</TableHead>
              <TableHead>Blood Group</TableHead>
              <TableHead>Ward / Room</TableHead>
              <TableHead>Doctor</TableHead>
              <TableHead>Contact Info</TableHead>
              <TableHead>Medical History</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {patients.map((patient) => (
              <TableRow key={patient._id} className="hover:bg-muted/50">
                <TableCell className="font-mono text-sm">{patient.patientId}</TableCell>
                <TableCell className="font-medium">{patient.name}</TableCell>
                <TableCell>{patient.age}</TableCell>
                <TableCell>{getGenderLabel(patient.gender)}</TableCell>
                <TableCell className="font-mono">{patient.bloodGroup}</TableCell>
                <TableCell className="font-mono">{patient.roomNumber ? `${patient.roomNumber}${patient.ward ? ` - ${patient.ward}` : ''}` : '—'}</TableCell>
                <TableCell className="text-sm">{patient.assignedDoctor?.name ?? '—'}</TableCell>
                <TableCell className="text-sm font-mono">{patient.contactNumber || '—'}</TableCell>
                <TableCell className="text-sm max-w-[150px] truncate text-muted-foreground" title={patient.medicalHistory}>
                  {patient.medicalHistory || '—'}
                </TableCell>
                <TableCell>
                  <Badge
                    className={`capitalize ${
                      admissionStatusStyles[patient.admissionStatus as keyof typeof admissionStatusStyles] ?? ''
                    }`}
                  >
                    {patient.admissionStatus}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm">
                        <MoreHorizontal className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        onClick={() => setViewingPatient(patient)}
                        className="flex items-center gap-2"
                      >
                        <Eye className="w-4 h-4" />
                        View Details
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => setEditingPatient(patient)}
                        className="flex items-center gap-2"
                      >
                        <Edit2 className="w-4 h-4" />
                        Edit
                      </DropdownMenuItem>
                      {isAdmin && (
                        <DropdownMenuItem
                          onClick={() => setDeletingId(patient._id)}
                          className="flex items-center gap-2 text-red-600 dark:text-red-400"
                        >
                          <Trash2 className="w-4 h-4" />
                          Delete
                        </DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {editingPatient && (
        <EditPatientDialog
          patient={editingPatient}
          open={!!editingPatient}
          onOpenChange={(open) => !open && setEditingPatient(null)}
        />
      )}

      {viewingPatient && (
        <PatientDetailsSheet
          patient={viewingPatient}
          open={!!viewingPatient}
          onOpenChange={(open) => !open && setViewingPatient(null)}
        />
      )}

      <DeleteConfirmationDialog
        open={!!deletingId}
        onOpenChange={(open) => !open && setDeletingId(null)}
        onConfirm={handleDelete}
        title="Delete Patient"
        description="Are you sure you want to delete this patient? This action cannot be undone."
        isLoading={deletePatient.isPending}
      />
    </>
  )
}
