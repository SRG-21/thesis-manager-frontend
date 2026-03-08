import api from './api'
import type { Parameter, ParameterEntry, ComparativeData, ChartDataPoint } from '@/types'
import { isDemoMode } from '@/lib/env'
import { demoService } from './demo-store'

export const parameterService = {
  getByThesis: (thesisId: string) =>
    isDemoMode ? demoService.getParametersByThesis(thesisId) : api.get<Parameter[]>(`/parameters/thesis/${thesisId}`).then(r => r.data),

  createForThesis: (thesisId: string, data: Partial<Parameter>) =>
    isDemoMode ? demoService.createParameterForThesis(thesisId, data) : api.post<Parameter>(`/parameters/thesis/${thesisId}`, data).then(r => r.data),

  addEntries: (patientId: string, entries: { parameterId: string; value: number; recordedDate: string }[]) =>
    isDemoMode ? demoService.addParameterEntries(patientId, entries) : api.post<ParameterEntry[]>(`/parameters/patient/${patientId}`, { entries }).then(r => r.data),

  getPatientData: (patientId: string) =>
    isDemoMode ? demoService.getPatientData(patientId) : api.get<ComparativeData>(`/parameters/patient/${patientId}`).then(r => r.data),

  getChartData: (patientId: string, parameterIds: string[]) =>
    isDemoMode ? demoService.getPatientChartData(patientId, parameterIds) : api.get<ChartDataPoint[]>(`/parameters/patient/${patientId}/chart`, { params: { parameterIds: parameterIds.join(',') } }).then(r => r.data),
}
