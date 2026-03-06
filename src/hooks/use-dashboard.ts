import { useQuery } from '@tanstack/react-query'
import { dashboardService } from '@/services/dashboard-service'

export function useDashboard() {
  return useQuery({
    queryKey: ['dashboard'],
    queryFn: dashboardService.get,
  })
}

export function useThesisStats(thesisId: string) {
  return useQuery({
    queryKey: ['dashboard', 'stats', thesisId],
    queryFn: () => dashboardService.getThesisStats(thesisId),
    enabled: !!thesisId,
  })
}
