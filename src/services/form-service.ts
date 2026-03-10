import api from './api'
import type { FormTemplate, FormLink } from '@/types'
import { isDemoMode } from '@/lib/env'
import { demoService } from './demo-store'

export const formService = {
  getByThesis: (thesisId: string) =>
    isDemoMode ? demoService.getFormsByThesis(thesisId) : api.get<FormTemplate[]>(`/forms/thesis/${thesisId}`).then(r => r.data),

  create: (thesisId: string, data: Partial<FormTemplate>) =>
    isDemoMode ? demoService.createForm(thesisId, data) : api.post<FormTemplate>(`/forms/thesis/${thesisId}`, data).then(r => r.data),

  update: (id: string, data: Partial<FormTemplate>) =>
    isDemoMode ? demoService.updateForm(id, data) : api.put<FormTemplate>(`/forms/${id}`, data).then(r => r.data),

  sendLink: (formId: string, data: { patientId: string; timepoint: string; expiresInDays: number }) =>
    isDemoMode ? demoService.sendFormLink(formId, data) : api.post<FormLink>(`/forms/${formId}/send-link`, data).then(r => r.data),

  getPatientLinks: (patientId: string) =>
    isDemoMode ? demoService.getPatientLinks(patientId) : api.get<FormLink[]>(`/forms/patient/${patientId}/form-links`).then(r => r.data),

  getPublicForm: (token: string) =>
    isDemoMode ? demoService.getPublicForm(token) : api.get(`/f/${token}`).then(r => r.data),

  submitPublicForm: (token: string, data: Record<string, unknown>) =>
    isDemoMode ? demoService.submitPublicForm(token, data) : api.post(`/f/${token}/submit`, { data }).then(r => r.data),
}
