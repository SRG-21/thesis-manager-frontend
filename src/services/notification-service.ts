import api from './api'
import type { Notification, PaginatedResponse } from '@/types'
import { isDemoMode } from '@/lib/env'
import { demoService } from './demo-store'

export const notificationService = {
  getAll: (params?: { unreadOnly?: string; page?: number; limit?: number }) =>
    isDemoMode ? demoService.getNotifications(params) : api.get<PaginatedResponse<Notification>>('/notifications', { params }).then(r => r.data),

  markRead: (id: string) =>
    isDemoMode ? demoService.markNotificationRead(id) : api.patch<Notification>(`/notifications/${id}/read`).then(r => r.data),
}
