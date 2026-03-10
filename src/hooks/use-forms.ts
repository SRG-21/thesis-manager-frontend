import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { formService } from '@/services/form-service'
import type { FormTemplate } from '@/types'

export function useForms(thesisId: string) {
  return useQuery({
    queryKey: ['forms', thesisId],
    queryFn: () => formService.getByThesis(thesisId),
    enabled: !!thesisId,
  })
}

export function useCreateForm() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ thesisId, data }: { thesisId: string; data: Partial<FormTemplate> }) =>
      formService.create(thesisId, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['forms'] }),
  })
}

export function useUpdateForm() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<FormTemplate> }) =>
      formService.update(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['forms'] }),
  })
}

export function useSendFormLink() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ formId, data }: { formId: string; data: { patientId: string; timepoint: string; expiresInDays: number } }) =>
      formService.sendLink(formId, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['form-links'] }),
  })
}

export function usePatientFormLinks(patientId: string) {
  return useQuery({
    queryKey: ['form-links', patientId],
    queryFn: () => formService.getPatientLinks(patientId),
    enabled: !!patientId,
  })
}

export function usePublicForm(token: string) {
  return useQuery({
    queryKey: ['public-form', token],
    queryFn: () => formService.getPublicForm(token),
    enabled: !!token,
  })
}

export function useSubmitPublicForm() {
  return useMutation({
    mutationFn: ({ token, data }: { token: string; data: Record<string, unknown> }) =>
      formService.submitPublicForm(token, data),
  })
}
