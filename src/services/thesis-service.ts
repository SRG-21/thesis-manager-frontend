import api from './api'
import type { Thesis, PaginatedResponse, Proforma } from '@/types'
import { isDemoMode } from '@/lib/env'
import { demoService } from './demo-store'

export const thesisService = {
  getAll: (params?: { status?: string; search?: string; page?: number; limit?: number }) =>
    isDemoMode ? demoService.getTheses(params) : api.get<PaginatedResponse<Thesis>>('/theses', { params }).then(r => r.data),

  getById: (id: string) =>
    isDemoMode ? demoService.getThesis(id) : api.get<Thesis>(`/theses/${id}`).then(r => r.data),

  create: (data: Partial<Thesis>) =>
    isDemoMode ? demoService.createThesis(data) : api.post<Thesis>('/theses', data).then(r => r.data),

  update: (id: string, data: Partial<Thesis>) =>
    isDemoMode ? demoService.updateThesis(id, data) : api.put<Thesis>(`/theses/${id}`, data).then(r => r.data),

  addCollaborator: (id: string, email: string) =>
    isDemoMode ? demoService.addCollaborator(id, email) : api.post<Thesis>(`/theses/${id}/collaborators`, { email }).then(r => r.data),

  getProforma: (id: string) =>
    isDemoMode ? demoService.getProforma(id) : api.get<Proforma | null>(`/theses/${id}/proforma`).then(r => r.data),

  updateProforma: (id: string, data: Partial<Proforma>, force?: boolean) =>
    isDemoMode ? demoService.updateProforma(id, data) : api.put<Proforma>(`/theses/${id}/proforma`, data, { params: force ? { force: true } : undefined }).then(r => r.data),
}
