export interface User {
  id: string
  _id?: string
  email: string
  name: string
  role: 'super_admin' | 'admin' | 'doctor' | 'collaborator'
  tenantId: string
  department?: string
  specialization?: string
  isActive?: boolean
  lastLogin?: string
  createdAt?: string
}

export interface AuthResponse {
  accessToken: string
  refreshToken: string
  user: User
}

export interface RefreshResponse {
  accessToken: string
  refreshToken: string
}

export interface Thesis {
  _id: string
  tenantId: string
  title: string
  objectives?: string
  hypothesis?: string
  studyType: string
  status: 'draft' | 'active' | 'completed' | 'archived'
  sampleSizeTarget: number
  startDate?: string
  endDate?: string
  department?: string
  guideName?: string
  ethicsApprovalNo?: string
  createdBy: { _id: string; name: string; email: string }
  collaborators: { _id: string; name: string; email: string }[]
  createdAt: string
  updatedAt: string
}

export interface PaginatedResponse<T> {
  data: T[]
  pagination: {
    page: number
    limit: number
    total: number
    pages: number
  }
}

export interface DemographicField {
  fieldName: string
  fieldType: 'text' | 'number' | 'dropdown' | 'date'
  options?: string[]
  required: boolean
}

export interface ParameterDef {
  name: string
  unit: string
  normalMin: number
  normalMax: number
  frequency: 'baseline' | 'weekly' | 'monthly' | 'every_visit'
  category: 'primary' | 'secondary' | 'safety'
  order: number
}

export interface Timepoint {
  label: string
  daysFromEnrollment: number
  parameterIndices: number[]
}

export interface Investigation {
  name: string
  timepointIndices: number[]
}

export interface Proforma {
  _id: string
  thesisId: string
  demographics: DemographicField[]
  inclusionCriteria: string[]
  exclusionCriteria: string[]
  parameters: ParameterDef[]
  timepoints: Timepoint[]
  investigations: Investigation[]
  isDraft: boolean
  finalizedAt: string | null
  createdAt: string
}

export interface Patient {
  _id: string
  studyCode: string
  thesisId: string
  demographics: Record<string, unknown>
  enrollmentDate: string
  status: 'active' | 'completed' | 'withdrawn'
  inclusionCriteria: Record<string, boolean>
  withdrawalReason?: string
  createdAt: string
}

export interface Parameter {
  _id: string
  name: string
  unit: string
  normalMin: number
  normalMax: number
  category: 'primary' | 'secondary' | 'safety'
  order: number
}

export interface ParameterEntry {
  _id: string
  parameterId: string
  value: number
  recordedDate: string
  source: 'manual' | 'form'
}

export interface ComparativeData {
  parameters: { id: string; name: string; unit: string; normalMin: number; normalMax: number }[]
  dates: string[]
  entries: Record<string, Record<string, { value: number; trend: 'up' | 'down' | null }>>
}

export interface ChartDataPoint {
  date: string
  values: Record<string, number>
}

export interface FormField {
  id: string
  type: 'text' | 'number' | 'date' | 'dropdown' | 'checkbox' | 'scale' | 'file'
  label: string
  required?: boolean
  placeholder?: string
  options?: string[]
  min?: number
  max?: number
}

export interface FormTemplate {
  _id: string
  title: string
  fields: FormField[]
  schedule: { label: string; daysFromEnrollment: number }[]
  createdBy: string
  createdAt: string
}

export interface FormLink {
  _id: string
  formTemplateId: { _id: string; title: string } | string
  patientId: string
  token: string
  expiresAt: string
  timepoint: string
  status: 'pending' | 'completed' | 'expired'
  sentAt?: string
  completedAt?: string
}

export interface PatientFile {
  _id: string
  name: string
  url: string
  publicId?: string
  category: 'lab_report' | 'scan' | 'consent' | 'other'
  mimeType: string
  size: number
  visitDate?: string
  uploadedBy?: string
  uploadedAt: string
}

export interface TimelineEvent {
  type: 'parameter_entry' | 'form_link'
  date: string
  data: Record<string, unknown>
}

export interface DashboardData {
  totalTheses: number
  activeStudies: number
  totalPatients: number
  pendingFollowUps: number
  recentActivity: { _id: string; title: string; status: string; updatedAt: string }[]
}

export interface ThesisStats {
  enrolled: number
  sampleSizeTarget: number
  completionRate: number
  parameterStats: {
    parameterId: string
    name: string
    unit: string
    n: number
    mean: number
    sd: number
    min: number
    max: number
  }[]
}

export interface Notification {
  _id: string
  type: string
  title: string
  message: string
  read: boolean
  actionUrl?: string
  createdAt: string
}

export interface ApiError {
  error: {
    message: string
    code: string
    details?: Record<string, unknown>
  }
}
