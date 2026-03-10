import api from './api'
import type { PatientFile } from '@/types'
import { isDemoMode } from '@/lib/env'
import { demoService } from './demo-store'

export const fileService = {
  upload: (patientId: string, file: File, category: string, visitDate?: string) => {
    if (isDemoMode) {
      return demoService.uploadFile(patientId, file, category, visitDate)
    }

    const formData = new FormData()
    formData.append('file', file)
    formData.append('category', category)
    if (visitDate) formData.append('visitDate', visitDate)
    return api.post<PatientFile>(`/files/patient/${patientId}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then(r => r.data)
  },

  getByPatient: (patientId: string, category?: string) =>
    isDemoMode ? demoService.getFilesByPatient(patientId, category) : api.get<PatientFile[]>(`/files/patient/${patientId}`, { params: category ? { category } : undefined }).then(r => r.data),

  delete: (id: string) =>
    isDemoMode ? demoService.deleteFile(id) : api.delete(`/files/${id}`).then(r => r.data),
}
