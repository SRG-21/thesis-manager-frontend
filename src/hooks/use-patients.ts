import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { patientService } from '@/services/patient-service'
import type { Patient } from '@/types'

export function usePatients(thesisId: string, params?: { search?: string; status?: string; page?: number; limit?: number }) {
  return useQuery({
    queryKey: ['patients', thesisId, params],
    queryFn: () => patientService.getByThesis(thesisId, params),
    enabled: !!thesisId,
  })
}

export function usePatient(id: string) {
  return useQuery({
    queryKey: ['patients', 'detail', id],
    queryFn: () => patientService.getById(id),
    enabled: !!id,
  })
}

export function useCreatePatient() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ thesisId, data }: { thesisId: string; data: Parameters<typeof patientService.create>[1] }) =>
      patientService.create(thesisId, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['patients'] }),
  })
}

export function useUpdatePatient() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Patient> }) => patientService.update(id, data),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: ['patients'] })
      qc.invalidateQueries({ queryKey: ['patients', 'detail', id] })
    },
  })
}

export function usePatientTimeline(id: string) {
  return useQuery({
    queryKey: ['patients', 'timeline', id],
    queryFn: () => patientService.getTimeline(id),
    enabled: !!id,
  })
}
