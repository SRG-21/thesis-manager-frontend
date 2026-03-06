import api from './api'
import type { DashboardData, ThesisStats } from '@/types'
import { isDemoMode } from '@/lib/env'
import { demoService } from './demo-store'

export const dashboardService = {
  get: () =>
    isDemoMode ? demoService.getDashboard() : api.get<DashboardData>('/dashboard').then(r => r.data),

  getThesisStats: (thesisId: string) =>
    isDemoMode ? demoService.getThesisStats(thesisId) : api.get<ThesisStats>(`/dashboard/thesis/${thesisId}/stats`).then(r => r.data),
}
