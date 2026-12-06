'use client'

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Badge } from '@/components/ui/badge'
import type { Patient } from '@/services/patient.service'

interface PatientDetailsSheetProps {
  patient: Patient
  open: boolean
  onOpenChange: (open: boolean) => void
}

const genderLabels = {
  male: 'Male',
  female: 'Female',
  other: 'Other',
}

const admissionStatusStyles = {
  admitted: 'bg-primary/20 text-primary border-primary/30',
  discharged: 'bg-gray-200 text-gray-800 border-gray-300',
  pending: 'bg-yellow-200 text-yellow-800 border-yellow-300',
}

export function PatientDetailsSheet({ patient, open, onOpenChange }: PatientDetailsSheetProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:w-96">
        <SheetHeader>
          <SheetTitle>Patient Details</SheetTitle>
          <SheetDescription>
            Complete information for {patient.name}
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-6 mt-6 max-h-[80vh] overflow-y-auto pr-2">
          {/* Basic Info */}
          <div className="space-y-4">
            <h3 className="font-semibold text-foreground">Personal Information</h3>
            <div className="space-y-3">
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wide">Patient ID</p>
                <p className="font-mono text-sm">{patient.patientId}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wide">Full Name</p>
                <p className="font-medium">{patient.name}</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Age</p>
                  <p className="font-medium">{patient.age}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Gender</p>
                  <p className="font-medium">{genderLabels[patient.gender?.toLowerCase() as keyof typeof genderLabels] ?? patient.gender ?? '—'}</p>
                </div>
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wide">Blood Group</p>
                <p className="font-mono text-sm">{patient.bloodGroup}</p>
              </div>
            </div>
          </div>

          {/* Contact Info */}
          <div className="space-y-4">
            <h3 className="font-semibold text-foreground">Contact Information</h3>
            <div className="space-y-3">
              {(patient.contactNumber || patient.phone) && (
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Contact Number</p>
                  <p className="font-medium">{patient.phone ?? patient.contactNumber}</p>
                </div>
              )}
              {patient.emergencyContact && (
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Emergency Contact</p>
                  <p className="font-medium">
                    {typeof patient.emergencyContact === 'object' ? (
                      <>
                        {patient.emergencyContact.name} 
                        {patient.emergencyContact.relation && ` (${patient.emergencyContact.relation})`}
                        {patient.emergencyContact.phone && ` - ${patient.emergencyContact.phone}`}
                      </>
                    ) : (
                      patient.emergencyContact
                    )}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Room & Doctor */}
          <div className="space-y-4">
            <h3 className="font-semibold text-foreground">Hospital Information</h3>
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Ward</p>
                  <p className="font-medium">{patient.ward || '—'}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Room Number</p>
                  <p className="font-medium">{patient.roomNumber}</p>
                </div>
              </div>
              {patient.bedNumber && (
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Bed Number</p>
                  <p className="font-mono font-medium">{patient.bedNumber}</p>
                </div>
              )}
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wide">Assigned Doctor</p>
                <p className="font-medium">{patient.assignedDoctor?.name ?? '—'}</p>
                <p className="text-sm text-muted-foreground">{patient.assignedDoctor?.staffId ?? patient.assignedDoctor?.doctorId ?? ''}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wide">Admission Status</p>
                <div className="mt-2">
                  <Badge
                    className={`capitalize ${
                      admissionStatusStyles[patient.admissionStatus as keyof typeof admissionStatusStyles]
                    }`}
                  >
                    {patient.admissionStatus}
                  </Badge>
                </div>
              </div>
            </div>
          </div>

          {/* Medical History */}
          {(patient.medicalHistory || patient.medicalInfo?.condition) && (
            <div className="space-y-4">
              <h3 className="font-semibold text-foreground">Medical History</h3>
              <p className="text-sm text-muted-foreground">{patient.medicalInfo?.condition ?? patient.medicalHistory}</p>
            </div>
          )}

          {/* Allergies */}
          {((patient.allergies && patient.allergies.length > 0) || (patient.medicalInfo?.allergies && patient.medicalInfo.allergies.length > 0)) && (
            <div className="space-y-4">
              <h3 className="font-semibold text-foreground">Allergies</h3>
              <div className="flex flex-wrap gap-2">
                {(patient.medicalInfo?.allergies ?? patient.allergies ?? []).map((allergy: string, idx: number) => (
                  <Badge key={idx} variant="outline">
                    {allergy}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Metadata */}
          <div className="space-y-3 pt-4 border-t border-border text-xs text-muted-foreground">
            <div>
              <p>Created: {patient.createdAt ? new Date(patient.createdAt).toLocaleString() : '—'}</p>
            </div>
            <div>
              <p>Last Updated: {patient.updatedAt ? new Date(patient.updatedAt).toLocaleString() : '—'}</p>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
