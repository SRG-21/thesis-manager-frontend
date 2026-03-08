import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { parameterService } from '@/services/parameter-service'

export function useParameters(thesisId: string) {
  return useQuery({
    queryKey: ['parameters', thesisId],
    queryFn: () => parameterService.getByThesis(thesisId),
    enabled: !!thesisId,
  })
}

export function usePatientParameters(patientId: string) {
  return useQuery({
    queryKey: ['parameters', 'patient', patientId],
    queryFn: () => parameterService.getPatientData(patientId),
    enabled: !!patientId,
  })
}

export function usePatientChart(patientId: string, parameterIds: string[]) {
  return useQuery({
    queryKey: ['parameters', 'chart', patientId, parameterIds],
    queryFn: () => parameterService.getChartData(patientId, parameterIds),
    enabled: !!patientId && parameterIds.length > 0,
  })
}

export function useAddParameterEntries() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ patientId, entries }: { patientId: string; entries: { parameterId: string; value: number; recordedDate: string }[] }) =>
      parameterService.addEntries(patientId, entries),
    onSuccess: (_, { patientId }) => {
      qc.invalidateQueries({ queryKey: ['parameters', 'patient', patientId] })
      qc.invalidateQueries({ queryKey: ['parameters', 'chart', patientId] })
    },
  })
}
