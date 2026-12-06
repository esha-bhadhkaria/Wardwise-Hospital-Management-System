'use client'

import { useState, useEffect } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useUpdatePatient } from '@/hooks/usePatient'
import { useRooms } from '@/hooks/useRoom'
import { Loader2 } from 'lucide-react'
import type { Patient } from '@/services/patient.service'

const patientSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  age: z.coerce.number().min(0, 'Age must be positive'),
  gender: z.enum(['male', 'female', 'other']),
  bloodGroup: z.string().min(1, 'Blood group is required'),
  roomNumber: z.string().min(1, 'Room number is required'),
  doctorName: z.string().min(1, 'Doctor name is required'),
  doctorStaffId: z.string().min(1, 'Doctor staff ID is required'),
  admissionStatus: z.enum(['admitted', 'discharged', 'pending', 'reserved']),
  contactNumber: z.string().regex(/^\d{10}$/, 'Contact number must be exactly 10 digits'),
  emergencyContact: z.string().optional().refine(val => !val || /^\d{10}$/.test(val), {
    message: 'Emergency contact must be exactly 10 digits if provided'
  }),
  medicalHistory: z.string().optional(),
})

type PatientFormData = z.infer<typeof patientSchema>

interface EditPatientDialogProps {
  patient: Patient
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function EditPatientDialog({ patient, open, onOpenChange }: EditPatientDialogProps) {
  const updatePatient = useUpdatePatient()
  const [error, setError] = useState<string | null>(null)

  const { data: roomsData } = useRooms({ page: 1, limit: 1000 })
  const rooms = roomsData?.data || []

  const {
    register,
    handleSubmit,
    formState: { errors },
    control,
    reset,
    setValue,
  } = useForm<PatientFormData>({
    resolver: zodResolver(patientSchema) as any,
    defaultValues: {
      name: patient.name,
      age: patient.age,
      gender: patient.gender,
      bloodGroup: patient.bloodGroup,
      roomNumber: patient.roomNumber,
      doctorName: patient.assignedDoctor?.name ?? '',
      doctorStaffId: patient.assignedDoctor?.staffId ?? patient.assignedDoctor?.doctorId ?? '',
      admissionStatus: patient.admissionStatus,
      contactNumber: patient.contactNumber ?? patient.phone ?? '',
      emergencyContact: typeof patient.emergencyContact === 'object' ? patient.emergencyContact?.name ?? '' : patient.emergencyContact ?? '',
      medicalHistory: patient.medicalHistory ?? '',
    },
  })

  useEffect(() => {
    if (open) {
      reset({
        name: patient.name,
        age: patient.age,
        gender: patient.gender,
        bloodGroup: patient.bloodGroup,
        roomNumber: patient.roomNumber,
        doctorName: patient.assignedDoctor?.name ?? '',
        doctorStaffId: patient.assignedDoctor?.staffId ?? patient.assignedDoctor?.doctorId ?? '',
        admissionStatus: patient.admissionStatus,
        contactNumber: patient.contactNumber ?? patient.phone ?? '',
        emergencyContact: typeof patient.emergencyContact === 'object' ? patient.emergencyContact?.name ?? '' : patient.emergencyContact ?? '',
        medicalHistory: patient.medicalHistory ?? '',
      })
    }
  }, [open, patient, reset])

  const onSubmit = async (data: PatientFormData) => {
    setError(null)
    try {
      await updatePatient.mutateAsync({
        id: patient._id,
        patient: {
          name: data.name,
          age: data.age,
          gender: data.gender,
          bloodGroup: data.bloodGroup,
          roomNumber: data.roomNumber,
          admissionStatus: data.admissionStatus,
          assignedDoctor: {
            name: data.doctorName,
            staffId: data.doctorStaffId,
          },
          contactNumber: data.contactNumber,
          emergencyContact: data.emergencyContact || undefined,
          medicalHistory: data.medicalHistory || undefined,
        },
      })
      onOpenChange(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update patient')
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col p-0 overflow-hidden">
        <DialogHeader className="p-6 pb-4 border-b border-border/40 shrink-0">
          <DialogTitle>Edit Patient</DialogTitle>
          <DialogDescription>
            Update the patient information
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col flex-1 overflow-hidden">
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {error && (
              <div className="p-4 rounded-lg bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800">
                <p className="text-sm text-red-800 dark:text-red-200">{error}</p>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  Full Name
                </label>
                <Input
                  placeholder="John Doe"
                  {...register('name')}
                  className="h-10"
                />
                {errors.name && (
                  <p className="text-xs text-red-600 dark:text-red-400 mt-1">
                    {errors.name.message}
                  </p>
                )}
              </div>

              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  Age
                </label>
                <Input
                  type="number"
                  placeholder="30"
                  {...register('age')}
                  className="h-10"
                />
                {errors.age && (
                  <p className="text-xs text-red-600 dark:text-red-400 mt-1">
                    {errors.age.message}
                  </p>
                )}
              </div>

              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  Gender
                </label>
                <Controller
                  name="gender"
                  control={control}
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className="h-10">
                        <SelectValue placeholder="Select gender" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="male">Male</SelectItem>
                        <SelectItem value="female">Female</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
                {errors.gender && (
                  <p className="text-xs text-red-600 dark:text-red-400 mt-1">
                    {errors.gender.message}
                  </p>
                )}
              </div>

              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  Blood Group
                </label>
                <Controller
                  name="bloodGroup"
                  control={control}
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className="h-10">
                        <SelectValue placeholder="Select blood group" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="O+">O+</SelectItem>
                        <SelectItem value="O-">O-</SelectItem>
                        <SelectItem value="A+">A+</SelectItem>
                        <SelectItem value="A-">A-</SelectItem>
                        <SelectItem value="B+">B+</SelectItem>
                        <SelectItem value="B-">B-</SelectItem>
                        <SelectItem value="AB+">AB+</SelectItem>
                        <SelectItem value="AB-">AB-</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
                {errors.bloodGroup && (
                  <p className="text-xs text-red-600 dark:text-red-400 mt-1">
                    {errors.bloodGroup.message}
                  </p>
                )}
              </div>

              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  Room Number
                </label>
                <Controller
                  name="roomNumber"
                  control={control}
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className="h-10">
                        <SelectValue placeholder="Select room" />
                      </SelectTrigger>
                      <SelectContent>
                        {rooms.map((room) => (
                          <SelectItem key={room._id} value={room.roomNumber}>
                            Ward {room.ward} - Room {room.roomNumber} ({room.roomType})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                {errors.roomNumber && (
                  <p className="text-xs text-red-600 dark:text-red-400 mt-1">
                    {errors.roomNumber.message}
                  </p>
                )}
              </div>

              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  Doctor Name
                </label>
                <Input
                  placeholder="Dr. Smith"
                  {...register('doctorName')}
                  className="h-10"
                />
                {errors.doctorName && (
                  <p className="text-xs text-red-600 dark:text-red-400 mt-1">
                    {errors.doctorName.message}
                  </p>
                )}
              </div>

              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  Doctor Staff ID
                </label>
                <Input
                  placeholder="D001"
                  {...register('doctorStaffId')}
                  className="h-10"
                />
                {errors.doctorStaffId && (
                  <p className="text-xs text-red-600 dark:text-red-400 mt-1">
                    {errors.doctorStaffId.message}
                  </p>
                )}
              </div>

              <div className="col-span-2">
                <label className="text-sm font-medium text-foreground mb-2 block">
                  Admission Status
                </label>
                <Controller
                  name="admissionStatus"
                  control={control}
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className="h-10">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="admitted">Admitted</SelectItem>
                        <SelectItem value="discharged">Discharged</SelectItem>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="reserved">Reserved</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>

              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  Contact Number *
                </label>
                <Input
                  placeholder="10-digit contact number"
                  {...register('contactNumber')}
                  onChange={(e) => {
                    const val = e.target.value.replace(/\D/g, '');
                    setValue('contactNumber', val.slice(0, 10));
                  }}
                  className="h-10"
                />
                {errors.contactNumber && (
                  <p className="text-xs text-red-600 dark:text-red-400 mt-1">
                    {errors.contactNumber.message}
                  </p>
                )}
              </div>

              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  Emergency Contact (Optional)
                </label>
                <Input
                  placeholder="10-digit emergency contact"
                  {...register('emergencyContact')}
                  onChange={(e) => {
                    const val = e.target.value.replace(/\D/g, '');
                    setValue('emergencyContact', val.slice(0, 10));
                  }}
                  className="h-10"
                />
                {errors.emergencyContact && (
                  <p className="text-xs text-red-600 dark:text-red-400 mt-1">
                    {errors.emergencyContact.message}
                  </p>
                )}
              </div>

              <div className="col-span-2">
                <label className="text-sm font-medium text-foreground mb-2 block">
                  Medical History (Optional)
                </label>
                <Textarea
                  placeholder="Past illnesses, operations, allergies, chronic conditions, etc."
                  {...register('medicalHistory')}
                  className="min-h-[80px]"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 p-6 pt-4 border-t border-border/40 bg-card/50 shrink-0">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={updatePatient.isPending}
              className="gap-2 cursor-pointer"
            >
              {updatePatient.isPending && (
                <Loader2 className="w-4 h-4 animate-spin" />
              )}
              Update Patient
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
