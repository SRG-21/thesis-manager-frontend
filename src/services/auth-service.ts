import api from './api'
import type { AuthResponse, RefreshResponse, User } from '@/types'
import { isDemoMode } from '@/lib/env'
import { demoService } from './demo-store'

export const authService = {
  register: (data: { email: string; password: string; name: string; institutionName: string; department?: string; specialization?: string }) =>
    isDemoMode ? demoService.register(data) : api.post<AuthResponse>('/auth/register', data).then(r => r.data),

  login: (data: { email: string; password: string }) =>
    isDemoMode ? demoService.login(data) : api.post<AuthResponse>('/auth/login', data).then(r => r.data),

  refresh: (refreshToken: string) =>
    isDemoMode ? demoService.refresh() : api.post<RefreshResponse>('/auth/refresh', { refreshToken }).then(r => r.data),

  logout: () =>
    isDemoMode ? demoService.logout() : api.post('/auth/logout').then(r => r.data),

  getMe: () =>
    isDemoMode ? demoService.getMe() : api.get<User>('/auth/me').then(r => r.data),
}
