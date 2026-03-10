import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { fileService } from '@/services/file-service'

export function usePatientFiles(patientId: string, category?: string) {
  return useQuery({
    queryKey: ['files', patientId, category],
    queryFn: () => fileService.getByPatient(patientId, category),
    enabled: !!patientId,
  })
}

export function useUploadFile() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ patientId, file, category, visitDate }: { patientId: string; file: File; category: string; visitDate?: string }) =>
      fileService.upload(patientId, file, category, visitDate),
    onSuccess: (_, { patientId }) => qc.invalidateQueries({ queryKey: ['files', patientId] }),
  })
}

export function useDeleteFile() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => fileService.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['files'] }),
  })
}
