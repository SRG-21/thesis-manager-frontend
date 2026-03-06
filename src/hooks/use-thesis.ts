import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { thesisService } from '@/services/thesis-service'
import type { Thesis } from '@/types'

export function useTheses(params?: { status?: string; search?: string; page?: number; limit?: number }) {
  return useQuery({
    queryKey: ['theses', params],
    queryFn: () => thesisService.getAll(params),
  })
}

export function useThesis(id: string) {
  return useQuery({
    queryKey: ['theses', id],
    queryFn: () => thesisService.getById(id),
    enabled: !!id,
  })
}

export function useCreateThesis() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: Partial<Thesis>) => thesisService.create(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['theses'] }),
  })
}

export function useUpdateThesis() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Thesis> }) => thesisService.update(id, data),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: ['theses'] })
      qc.invalidateQueries({ queryKey: ['theses', id] })
    },
  })
}

export function useAddCollaborator() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, email }: { id: string; email: string }) => thesisService.addCollaborator(id, email),
    onSuccess: (_, { id }) => qc.invalidateQueries({ queryKey: ['theses', id] }),
  })
}

export function useProforma(thesisId: string) {
  return useQuery({
    queryKey: ['proforma', thesisId],
    queryFn: () => thesisService.getProforma(thesisId),
    enabled: !!thesisId,
  })
}

export function useUpdateProforma() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data, force }: { id: string; data: Partial<any>; force?: boolean }) =>
      thesisService.updateProforma(id, data, force),
    onSuccess: (_, { id }) => qc.invalidateQueries({ queryKey: ['proforma', id] }),
  })
}
