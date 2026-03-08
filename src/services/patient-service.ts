import api from './api'
import type { Patient, PaginatedResponse, TimelineEvent } from '@/types'
import { isDemoMode } from '@/lib/env'
import { demoService } from './demo-store'

export const patientService = {
  getByThesis: (thesisId: string, params?: { search?: string; status?: string; page?: number; limit?: number }) =>
    isDemoMode ? demoService.getPatientsByThesis(thesisId, params) : api.get<PaginatedResponse<Patient>>(`/patients/thesis/${thesisId}`, { params }).then(r => r.data),

  getById: (id: string) =>
    isDemoMode ? demoService.getPatient(id) : api.get<Patient>(`/patients/${id}`).then(r => r.data),

  create: (thesisId: string, data: { demographics: Record<string, unknown>; inclusionCriteria: Record<string, boolean>; enrollmentDate: string }) =>
    isDemoMode ? demoService.createPatient(thesisId, data) : api.post<Patient>(`/patients/thesis/${thesisId}`, data).then(r => r.data),

  update: (id: string, data: Partial<Patient>) =>
    isDemoMode ? demoService.updatePatient(id, data) : api.put<Patient>(`/patients/${id}`, data).then(r => r.data),

  getTimeline: (id: string) =>
    isDemoMode ? demoService.getPatientTimeline(id) : api.get<TimelineEvent[]>(`/patients/${id}/timeline`).then(r => r.data),
}
