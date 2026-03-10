import type {
  AuthResponse,
  ChartDataPoint,
  ComparativeData,
  DashboardData,
  FormLink,
  FormTemplate,
  Notification,
  PaginatedResponse,
  Parameter,
  ParameterEntry,
  Patient,
  PatientFile,
  Proforma,
  Thesis,
  ThesisStats,
  TimelineEvent,
  User,
} from '@/types'

type DemoUser = User & { password: string }

interface DemoDatabase {
  users: DemoUser[]
  theses: Thesis[]
  proformas: Record<string, Proforma>
  patients: Patient[]
  parametersByThesis: Record<string, Parameter[]>
  parameterEntriesByPatient: Record<string, ParameterEntry[]>
  formsByThesis: Record<string, FormTemplate[]>
  formLinks: FormLink[]
  filesByPatient: Record<string, PatientFile[]>
  notifications: Notification[]
}

interface StoredDemoDatabase {
  version: number
  data: DemoDatabase
}

const STORAGE_KEY = 'thesis-manager-demo-db'
const DEMO_SEED_VERSION = 2
const DEMO_ACCESS_TOKEN = 'demo-access-token'
const DEMO_REFRESH_TOKEN = 'demo-refresh-token'

const now = new Date('2026-06-11T10:00:00.000Z')

function dateOffset(days: number) {
  return new Date(now.getTime() + days * 24 * 60 * 60 * 1000).toISOString()
}

function makeId(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`
}

function buildInitialDatabase(): DemoDatabase {
  const demoUser: DemoUser = {
    id: 'user-demo-doctor',
    _id: 'user-demo-doctor',
    email: 'demo@thesismanager.local',
    name: 'Dr Karun Kamboj',
    role: 'doctor',
    tenantId: 'tenant-city-general',
    department: 'Radiation Oncology',
    specialization: 'Oncology Research',
    isActive: true,
    createdAt: dateOffset(-180),
    lastLogin: dateOffset(-1),
    password: 'demo123',
  }

  const collaborator: DemoUser = {
    id: 'user-demo-collab',
    _id: 'user-demo-collab',
    email: 'sibika@citygeneral.local',
    name: 'Dr Sibika',
    role: 'collaborator',
    tenantId: 'tenant-city-general',
    department: 'Radiation Oncology',
    specialization: 'Clinical Support',
    isActive: true,
    createdAt: dateOffset(-160),
    lastLogin: dateOffset(-2),
    password: 'demo123',
  }

  const theses: Thesis[] = [
    {
      _id: 'thesis-headneck',
      tenantId: 'tenant-city-general',
      title: 'Response Assessment of Concurrent Chemoradiation in Locally Advanced Head and Neck Cancer',
      objectives: 'Compare locoregional control, acute toxicities, and treatment compliance during concurrent chemoradiation.',
      hypothesis: 'Image-guided chemoradiation with structured toxicity monitoring improves early response assessment and treatment completion.',
      studyType: 'cohort',
      status: 'active',
      sampleSizeTarget: 90,
      startDate: dateOffset(-90),
      endDate: dateOffset(120),
      department: 'Radiation Oncology',
      guideName: 'Dr Karun Kamboj',
      ethicsApprovalNo: 'CGH-RO-2026-041',
      createdBy: { _id: demoUser.id, name: demoUser.name, email: demoUser.email },
      collaborators: [{ _id: collaborator.id, name: collaborator.name, email: collaborator.email }],
      createdAt: dateOffset(-100),
      updatedAt: dateOffset(-1),
    },
    {
      _id: 'thesis-cervix',
      tenantId: 'tenant-city-general',
      title: 'Tolerance and Early Outcome of Radical Radiotherapy in Carcinoma Cervix',
      objectives: 'Track treatment interruptions, hematologic toxicity, and early pelvic disease control.',
      hypothesis: 'Structured weekly review during radical radiotherapy reduces unplanned breaks and improves completion rates.',
      studyType: 'observational',
      status: 'draft',
      sampleSizeTarget: 75,
      startDate: dateOffset(-30),
      department: 'Radiation Oncology',
      guideName: 'Dr Karun Kamboj',
      ethicsApprovalNo: 'CGH-RO-2026-055',
      createdBy: { _id: demoUser.id, name: demoUser.name, email: demoUser.email },
      collaborators: [],
      createdAt: dateOffset(-40),
      updatedAt: dateOffset(-5),
    },
    {
      _id: 'thesis-breast',
      tenantId: 'tenant-city-general',
      title: 'Dosimetric Predictors of Acute Dermatitis in Adjuvant Breast Radiotherapy',
      objectives: 'Evaluate skin toxicity grades and correlate them with dose distribution and patient factors.',
      hypothesis: 'Higher hotspot volumes are associated with increased acute dermatitis during breast radiotherapy.',
      studyType: 'observational',
      status: 'completed',
      sampleSizeTarget: 60,
      startDate: dateOffset(-220),
      endDate: dateOffset(-20),
      department: 'Radiation Oncology',
      guideName: 'Dr Karun Kamboj',
      ethicsApprovalNo: 'CGH-RO-2025-219',
      createdBy: { _id: demoUser.id, name: demoUser.name, email: demoUser.email },
      collaborators: [],
      createdAt: dateOffset(-240),
      updatedAt: dateOffset(-10),
    },
  ]

  const parametersByThesis: Record<string, Parameter[]> = {
    'thesis-headneck': [
      { _id: 'param-weight-loss', name: 'Weight Loss', unit: 'kg', normalMin: 0, normalMax: 2, category: 'secondary', order: 1 },
      { _id: 'param-mucositis', name: 'Mucositis Grade', unit: 'grade', normalMin: 0, normalMax: 1, category: 'primary', order: 2 },
      { _id: 'param-hemoglobin', name: 'Hemoglobin', unit: 'g/dL', normalMin: 12, normalMax: 16, category: 'safety', order: 3 },
    ],
    'thesis-cervix': [
      { _id: 'param-hb-cervix', name: 'Hemoglobin', unit: 'g/dL', normalMin: 12, normalMax: 16, category: 'primary', order: 1 },
      { _id: 'param-wbc-cervix', name: 'WBC Count', unit: '10^9/L', normalMin: 4, normalMax: 11, category: 'safety', order: 2 },
      { _id: 'param-gi-toxicity', name: 'GI Toxicity Grade', unit: 'grade', normalMin: 0, normalMax: 1, category: 'secondary', order: 3 },
    ],
    'thesis-breast': [
      { _id: 'param-dermatitis', name: 'Dermatitis Grade', unit: 'grade', normalMin: 0, normalMax: 1, category: 'primary', order: 1 },
      { _id: 'param-pain-score', name: 'Pain Score', unit: '/10', normalMin: 0, normalMax: 3, category: 'secondary', order: 2 },
    ],
  }

  const patients: Patient[] = [
    {
      _id: 'patient-001',
      studyCode: 'HNC-001',
      thesisId: 'thesis-headneck',
      demographics: { Age: 58, Gender: 'Male', Site: 'Oropharynx', Stage: 'III' },
      enrollmentDate: dateOffset(-45),
      status: 'active',
      inclusionCriteria: { biopsyConfirmed: true, fitForCRT: true },
      createdAt: dateOffset(-45),
    },
    {
      _id: 'patient-002',
      studyCode: 'HNC-002',
      thesisId: 'thesis-headneck',
      demographics: { Age: 51, Gender: 'Female', Site: 'Larynx', Stage: 'IVA' },
      enrollmentDate: dateOffset(-20),
      status: 'active',
      inclusionCriteria: { biopsyConfirmed: true, fitForCRT: true },
      createdAt: dateOffset(-20),
    },
    {
      _id: 'patient-101',
      studyCode: 'CX-101',
      thesisId: 'thesis-cervix',
      demographics: { Age: 46, Gender: 'Female', Stage: 'IIB', Histology: 'SCC' },
      enrollmentDate: dateOffset(-12),
      status: 'active',
      inclusionCriteria: { biopsyConfirmed: true, radicalIntent: true },
      createdAt: dateOffset(-12),
    },
  ]

  const parameterEntriesByPatient: Record<string, ParameterEntry[]> = {
    'patient-001': [
      { _id: 'entry-001', parameterId: 'param-weight-loss', value: 0.8, recordedDate: dateOffset(-45), source: 'manual' },
      { _id: 'entry-002', parameterId: 'param-weight-loss', value: 2.6, recordedDate: dateOffset(-14), source: 'manual' },
      { _id: 'entry-003', parameterId: 'param-mucositis', value: 1, recordedDate: dateOffset(-45), source: 'manual' },
      { _id: 'entry-004', parameterId: 'param-mucositis', value: 3, recordedDate: dateOffset(-14), source: 'manual' },
      { _id: 'entry-005', parameterId: 'param-hemoglobin', value: 13.1, recordedDate: dateOffset(-45), source: 'manual' },
      { _id: 'entry-006', parameterId: 'param-hemoglobin', value: 11.4, recordedDate: dateOffset(-14), source: 'manual' },
    ],
    'patient-002': [
      { _id: 'entry-007', parameterId: 'param-weight-loss', value: 1.1, recordedDate: dateOffset(-20), source: 'manual' },
      { _id: 'entry-008', parameterId: 'param-mucositis', value: 2, recordedDate: dateOffset(-20), source: 'manual' },
    ],
    'patient-101': [
      { _id: 'entry-009', parameterId: 'param-hb-cervix', value: 11.8, recordedDate: dateOffset(-12), source: 'manual' },
      { _id: 'entry-010', parameterId: 'param-wbc-cervix', value: 5.4, recordedDate: dateOffset(-12), source: 'manual' },
      { _id: 'entry-011', parameterId: 'param-gi-toxicity', value: 1, recordedDate: dateOffset(-12), source: 'manual' },
    ],
  }

  const proformas: Record<string, Proforma> = {
    'thesis-headneck': {
      _id: 'proforma-headneck',
      thesisId: 'thesis-headneck',
      demographics: [
        { fieldName: 'Age', fieldType: 'number', required: true },
        { fieldName: 'Gender', fieldType: 'dropdown', options: ['Male', 'Female', 'Other'], required: true },
        { fieldName: 'Primary Site', fieldType: 'dropdown', options: ['Oral Cavity', 'Oropharynx', 'Hypopharynx', 'Larynx'], required: true },
      ],
      inclusionCriteria: ['Biopsy-proven head and neck malignancy', 'Planned for radical concurrent chemoradiation'],
      exclusionCriteria: ['Metastatic disease at presentation', 'Previous head and neck radiotherapy'],
      parameters: [
        { name: 'Mucositis Grade', unit: 'grade', normalMin: 0, normalMax: 1, frequency: 'weekly', category: 'primary', order: 1 },
        { name: 'Weight Loss', unit: 'kg', normalMin: 0, normalMax: 2, frequency: 'weekly', category: 'secondary', order: 2 },
      ],
      timepoints: [
        { label: 'Baseline', daysFromEnrollment: 0, parameterIndices: [0, 1] },
        { label: 'Week 3', daysFromEnrollment: 21, parameterIndices: [0, 1] },
      ],
      investigations: [{ name: 'Contrast CT Neck', timepointIndices: [0] }],
      isDraft: false,
      finalizedAt: dateOffset(-80),
      createdAt: dateOffset(-85),
    },
  }

  const formsByThesis: Record<string, FormTemplate[]> = {
    'thesis-headneck': [
      {
        _id: 'form-followup',
        title: 'Weekly Radiation Toxicity Review',
        fields: [
          { id: 'field-swallow', type: 'scale', label: 'Difficulty swallowing', min: 0, max: 10, required: true },
          { id: 'field-feeding', type: 'checkbox', label: 'Needs feeding support?', required: false },
          { id: 'field-notes', type: 'text', label: 'Toxicity notes', required: false },
        ],
        schedule: [{ label: 'Week 3', daysFromEnrollment: 21 }],
        createdBy: demoUser.id,
        createdAt: dateOffset(-30),
      },
    ],
  }

  const formLinks: FormLink[] = [
    {
      _id: 'form-link-001',
      formTemplateId: { _id: 'form-followup', title: 'Weekly Radiation Toxicity Review' },
      patientId: 'patient-001',
      token: 'demo-form-token-001',
      expiresAt: dateOffset(14),
      timepoint: 'Week 3',
      status: 'pending',
      sentAt: dateOffset(-2),
    },
  ]

  const filesByPatient: Record<string, PatientFile[]> = {
    'patient-001': [
      {
        _id: 'file-001',
        name: 'planning-ct-summary.pdf',
        url: '#',
        category: 'scan',
        mimeType: 'application/pdf',
        size: 248000,
        uploadedBy: demoUser.name,
        uploadedAt: dateOffset(-44),
      },
    ],
  }

  const notifications: Notification[] = [
    {
      _id: 'notif-001',
      type: 'follow_up',
      title: 'Patient follow-up due',
      message: 'HNC-001 is due for a Week 3 radiation toxicity review.',
      read: false,
      actionUrl: '/patients/patient-001',
      createdAt: dateOffset(-1),
    },
    {
      _id: 'notif-002',
      type: 'study_update',
      title: 'Study enrollment updated',
      message: 'Head and neck cancer cohort has reached 62% of planned enrollment.',
      read: true,
      actionUrl: '/theses/thesis-headneck',
      createdAt: dateOffset(-3),
    },
  ]

  return {
    users: [demoUser, collaborator],
    theses,
    proformas,
    patients,
    parametersByThesis,
    parameterEntriesByPatient,
    formsByThesis,
    formLinks,
    filesByPatient,
    notifications,
  }
}

let inMemoryDb: DemoDatabase | null = null

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value))
}

function loadDb() {
  if (inMemoryDb) return inMemoryDb

  if (typeof window !== 'undefined') {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as DemoDatabase | StoredDemoDatabase
      if ('version' in parsed && 'data' in parsed) {
        if (parsed.version === DEMO_SEED_VERSION) {
          inMemoryDb = parsed.data
          return inMemoryDb
        }
      } else {
        // Older demo snapshots were stored without versioning, so we replace them.
      }
    }
  }

  inMemoryDb = buildInitialDatabase()
  persistDb()
  return inMemoryDb
}

function persistDb() {
  if (typeof window !== 'undefined' && inMemoryDb) {
    const payload: StoredDemoDatabase = {
      version: DEMO_SEED_VERSION,
      data: inMemoryDb,
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
  }
}

function updateDb(mutator: (db: DemoDatabase) => void) {
  const db = loadDb()
  mutator(db)
  persistDb()
}

function withLatency<T>(value: T, timeout = 150): Promise<T> {
  return new Promise((resolve) => window.setTimeout(() => resolve(clone(value)), timeout))
}

function rejectWithStatus(status: number, message: string): Promise<never> {
  return Promise.reject({ response: { status, data: { error: { message } } } })
}

function paginate<T>(items: T[], page = 1, limit = 10): PaginatedResponse<T> {
  const safeLimit = limit || 10
  const safePage = page || 1
  const start = (safePage - 1) * safeLimit
  const data = items.slice(start, start + safeLimit)

  return {
    data,
    pagination: {
      page: safePage,
      limit: safeLimit,
      total: items.length,
      pages: Math.max(1, Math.ceil(items.length / safeLimit)),
    },
  }
}

function findUserByToken() {
  const db = loadDb()
  return db.users[0]
}

function buildAuthResponse(user: DemoUser): AuthResponse {
  return {
    accessToken: DEMO_ACCESS_TOKEN,
    refreshToken: DEMO_REFRESH_TOKEN,
    user: { ...user, password: undefined } as unknown as User,
  }
}

function getParametersForPatient(patientId: string) {
  const db = loadDb()
  const patient = db.patients.find((entry) => entry._id === patientId)
  if (!patient) return []
  return db.parametersByThesis[patient.thesisId] || []
}

function sortByDateDesc<T extends { createdAt?: string; updatedAt?: string; uploadedAt?: string }>(items: T[]) {
  return [...items].sort((a, b) => {
    const aDate = a.updatedAt || a.createdAt || a.uploadedAt || ''
    const bDate = b.updatedAt || b.createdAt || b.uploadedAt || ''
    return new Date(bDate).getTime() - new Date(aDate).getTime()
  })
}

export const demoService = {
  isDemoMode: true,

  login: async (data: { email: string; password: string }) => {
    const db = loadDb()
    const user = db.users.find((entry) => entry.email.toLowerCase() === data.email.toLowerCase())
    if (!user || user.password !== data.password) {
      return rejectWithStatus(401, 'Use demo@thesismanager.local / demo123 in demo mode.')
    }

    updateDb((draft) => {
      const found = draft.users.find((entry) => entry.id === user.id)
      if (found) found.lastLogin = new Date().toISOString()
    })

    return withLatency(buildAuthResponse(user))
  },

  register: async (data: {
    email: string
    password: string
    name: string
    institutionName: string
    department?: string
    specialization?: string
  }) => {
    const db = loadDb()
    const exists = db.users.some((entry) => entry.email.toLowerCase() === data.email.toLowerCase())
    if (exists) return rejectWithStatus(409, 'A demo user with that email already exists.')

    const user: DemoUser = {
      id: makeId('user'),
      _id: makeId('user'),
      email: data.email,
      name: data.name,
      role: 'admin',
      tenantId: 'tenant-demo-custom',
      department: data.department,
      specialization: data.specialization,
      isActive: true,
      createdAt: new Date().toISOString(),
      lastLogin: new Date().toISOString(),
      password: data.password,
    }

    updateDb((draft) => {
      draft.users.unshift(user)
    })

    return withLatency(buildAuthResponse(user))
  },

  refresh: async () => withLatency({
    accessToken: DEMO_ACCESS_TOKEN,
    refreshToken: DEMO_REFRESH_TOKEN,
  }),

  logout: async () => withLatency({ success: true }),

  getMe: async () => withLatency(buildAuthResponse(findUserByToken()).user),

  getDashboard: async () => {
    const db = loadDb()
    const activeStudies = db.theses.filter((entry) => entry.status === 'active').length
    const data: DashboardData = {
      totalTheses: db.theses.length,
      activeStudies,
      totalPatients: db.patients.length,
      pendingFollowUps: db.formLinks.filter((entry) => entry.status === 'pending').length,
      recentActivity: sortByDateDesc(db.theses).slice(0, 5).map((entry) => ({
        _id: entry._id,
        title: entry.title,
        status: entry.status,
        updatedAt: entry.updatedAt,
      })),
    }
    return withLatency(data)
  },

  getThesisStats: async (thesisId: string) => {
    const db = loadDb()
    const thesis = db.theses.find((entry) => entry._id === thesisId)
    if (!thesis) return rejectWithStatus(404, 'Thesis not found')

    const patients = db.patients.filter((entry) => entry.thesisId === thesisId)
    const params = db.parametersByThesis[thesisId] || []
    const parameterStats = params.map((parameter) => {
      const values = patients
        .flatMap((patient) => db.parameterEntriesByPatient[patient._id] || [])
        .filter((entry) => entry.parameterId === parameter._id)
        .map((entry) => entry.value)

      const n = values.length
      const mean = n ? values.reduce((sum, value) => sum + value, 0) / n : 0
      const variance = n ? values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / n : 0

      return {
        parameterId: parameter._id,
        name: parameter.name,
        unit: parameter.unit,
        n,
        mean: Number(mean.toFixed(2)),
        sd: Number(Math.sqrt(variance).toFixed(2)),
        min: n ? Math.min(...values) : 0,
        max: n ? Math.max(...values) : 0,
      }
    })

    const stats: ThesisStats = {
      enrolled: patients.length,
      sampleSizeTarget: thesis.sampleSizeTarget,
      completionRate: thesis.sampleSizeTarget ? Math.round((patients.length / thesis.sampleSizeTarget) * 100) : 0,
      parameterStats,
    }

    return withLatency(stats)
  },

  getTheses: async (params?: { status?: string; search?: string; page?: number; limit?: number }) => {
    const db = loadDb()
    let items = [...db.theses]
    if (params?.status) items = items.filter((entry) => entry.status === params.status)
    if (params?.search) {
      const search = params.search.toLowerCase()
      items = items.filter((entry) => entry.title.toLowerCase().includes(search) || entry.department?.toLowerCase().includes(search))
    }
    items.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    return withLatency(paginate(items, params?.page, params?.limit || 10))
  },

  getThesis: async (id: string) => {
    const thesis = loadDb().theses.find((entry) => entry._id === id)
    return thesis ? withLatency(thesis) : rejectWithStatus(404, 'Thesis not found')
  },

  createThesis: async (data: Partial<Thesis>) => {
    const user = findUserByToken()
    const thesis: Thesis = {
      _id: makeId('thesis'),
      tenantId: user.tenantId,
      title: data.title || 'Untitled Thesis',
      objectives: data.objectives,
      hypothesis: data.hypothesis,
      studyType: data.studyType || 'observational',
      status: 'draft',
      sampleSizeTarget: Number(data.sampleSizeTarget || 1),
      startDate: data.startDate,
      endDate: data.endDate,
      department: data.department,
      guideName: data.guideName,
      ethicsApprovalNo: data.ethicsApprovalNo,
      createdBy: { _id: user.id, name: user.name, email: user.email },
      collaborators: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    updateDb((db) => {
      db.theses.unshift(thesis)
      db.parametersByThesis[thesis._id] = []
    })

    return withLatency(thesis)
  },

  updateThesis: async (id: string, data: Partial<Thesis>) => {
    let updated: Thesis | undefined
    updateDb((db) => {
      const thesis = db.theses.find((entry) => entry._id === id)
      if (!thesis) return
      Object.assign(thesis, data, { updatedAt: new Date().toISOString() })
      updated = thesis
    })
    return updated ? withLatency(updated) : rejectWithStatus(404, 'Thesis not found')
  },

  addCollaborator: async (id: string, email: string) => {
    let updated: Thesis | undefined
    updateDb((db) => {
      const thesis = db.theses.find((entry) => entry._id === id)
      if (!thesis) return
      const existingUser = db.users.find((entry) => entry.email.toLowerCase() === email.toLowerCase())
      const collaborator = existingUser
        ? { _id: existingUser.id, name: existingUser.name, email: existingUser.email }
        : { _id: makeId('collab'), name: email.split('@')[0], email }

      if (!thesis.collaborators.some((entry) => entry.email.toLowerCase() === collaborator.email.toLowerCase())) {
        thesis.collaborators.push(collaborator)
      }
      thesis.updatedAt = new Date().toISOString()
      updated = thesis
    })
    return updated ? withLatency(updated) : rejectWithStatus(404, 'Thesis not found')
  },

  getProforma: async (id: string) => withLatency(loadDb().proformas[id] || null),

  updateProforma: async (id: string, data: Partial<Proforma>) => {
    const current = loadDb().proformas[id]
    const proforma: Proforma = {
      _id: current?._id || makeId('proforma'),
      thesisId: id,
      demographics: data.demographics || current?.demographics || [],
      inclusionCriteria: data.inclusionCriteria || current?.inclusionCriteria || [],
      exclusionCriteria: data.exclusionCriteria || current?.exclusionCriteria || [],
      parameters: data.parameters || current?.parameters || [],
      timepoints: data.timepoints || current?.timepoints || [],
      investigations: data.investigations || current?.investigations || [],
      isDraft: data.isDraft ?? current?.isDraft ?? true,
      finalizedAt: data.finalizedAt ?? current?.finalizedAt ?? null,
      createdAt: current?.createdAt || new Date().toISOString(),
    }

    updateDb((db) => {
      db.proformas[id] = proforma
      if (proforma.parameters.length > 0) {
        db.parametersByThesis[id] = proforma.parameters.map((parameter, index) => ({
          _id: db.parametersByThesis[id]?.[index]?._id || makeId('param'),
          name: parameter.name,
          unit: parameter.unit,
          normalMin: parameter.normalMin,
          normalMax: parameter.normalMax,
          category: parameter.category,
          order: parameter.order,
        }))
      }
    })

    return withLatency(proforma)
  },

  getPatientsByThesis: async (thesisId: string, params?: { search?: string; status?: string; page?: number; limit?: number }) => {
    const db = loadDb()
    let items = db.patients.filter((entry) => entry.thesisId === thesisId)
    if (params?.status) items = items.filter((entry) => entry.status === params.status)
    if (params?.search) {
      const search = params.search.toLowerCase()
      items = items.filter((entry) => entry.studyCode.toLowerCase().includes(search))
    }
    items.sort((a, b) => new Date(b.enrollmentDate).getTime() - new Date(a.enrollmentDate).getTime())
    return withLatency(paginate(items, params?.page, params?.limit || 10))
  },

  getPatient: async (id: string) => {
    const patient = loadDb().patients.find((entry) => entry._id === id)
    return patient ? withLatency(patient) : rejectWithStatus(404, 'Patient not found')
  },

  createPatient: async (thesisId: string, data: { demographics: Record<string, unknown>; inclusionCriteria: Record<string, boolean>; enrollmentDate: string }) => {
    const existing = loadDb().patients.filter((entry) => entry.thesisId === thesisId).length + 1
    const thesisCodeMap: Record<string, string> = {
      'thesis-headneck': 'HNC',
      'thesis-cervix': 'CX',
      'thesis-breast': 'BR',
    }
    const thesisCode = thesisCodeMap[thesisId] || 'ONC'
    const patient: Patient = {
      _id: makeId('patient'),
      studyCode: `${thesisCode}-${String(existing).padStart(3, '0')}`,
      thesisId,
      demographics: data.demographics,
      enrollmentDate: data.enrollmentDate,
      status: 'active',
      inclusionCriteria: data.inclusionCriteria,
      createdAt: new Date().toISOString(),
    }

    updateDb((db) => {
      db.patients.unshift(patient)
      db.parameterEntriesByPatient[patient._id] = []
      db.notifications.unshift({
        _id: makeId('notif'),
        type: 'patient',
        title: 'New patient enrolled',
        message: `${patient.studyCode} was added to the study.`,
        read: false,
        actionUrl: `/patients/${patient._id}`,
        createdAt: new Date().toISOString(),
      })
    })

    return withLatency(patient)
  },

  updatePatient: async (id: string, data: Partial<Patient>) => {
    let updated: Patient | undefined
    updateDb((db) => {
      const patient = db.patients.find((entry) => entry._id === id)
      if (!patient) return
      Object.assign(patient, data)
      updated = patient
    })
    return updated ? withLatency(updated) : rejectWithStatus(404, 'Patient not found')
  },

  getPatientTimeline: async (id: string) => {
    const db = loadDb()
    const entries = (db.parameterEntriesByPatient[id] || []).map<TimelineEvent>((entry) => ({
      type: 'parameter_entry',
      date: entry.recordedDate,
      data: { parameterId: entry.parameterId, value: entry.value, source: entry.source },
    }))
    const links = db.formLinks
      .filter((entry) => entry.patientId === id)
      .map<TimelineEvent>((entry) => ({
        type: 'form_link',
        date: entry.sentAt || entry.expiresAt,
        data: { timepoint: entry.timepoint, status: entry.status },
      }))

    const timeline = [...entries, ...links].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    return withLatency(timeline)
  },

  getParametersByThesis: async (thesisId: string) => withLatency(loadDb().parametersByThesis[thesisId] || []),

  createParameterForThesis: async (thesisId: string, data: Partial<Parameter>) => {
    const parameter: Parameter = {
      _id: makeId('param'),
      name: data.name || 'New Parameter',
      unit: data.unit || '',
      normalMin: Number(data.normalMin || 0),
      normalMax: Number(data.normalMax || 0),
      category: data.category || 'secondary',
      order: Number(data.order || 0),
    }

    updateDb((db) => {
      if (!db.parametersByThesis[thesisId]) db.parametersByThesis[thesisId] = []
      db.parametersByThesis[thesisId].push(parameter)
    })

    return withLatency(parameter)
  },

  addParameterEntries: async (patientId: string, entries: { parameterId: string; value: number; recordedDate: string }[]) => {
    const created: ParameterEntry[] = entries.map((entry) => ({
      _id: makeId('entry'),
      parameterId: entry.parameterId,
      value: entry.value,
      recordedDate: entry.recordedDate,
      source: 'manual',
    }))

    updateDb((db) => {
      if (!db.parameterEntriesByPatient[patientId]) db.parameterEntriesByPatient[patientId] = []
      db.parameterEntriesByPatient[patientId].push(...created)
    })

    return withLatency(created)
  },

  getPatientData: async (patientId: string) => {
    const parameters = getParametersForPatient(patientId)
    const entries = loadDb().parameterEntriesByPatient[patientId] || []
    const dates = [...new Set(entries.map((entry) => entry.recordedDate.slice(0, 10)))].sort()
    const comparativeEntries: ComparativeData['entries'] = {}

    for (const parameter of parameters) {
      const parameterEntries = entries
        .filter((entry) => entry.parameterId === parameter._id)
        .sort((a, b) => new Date(a.recordedDate).getTime() - new Date(b.recordedDate).getTime())

      comparativeEntries[parameter._id] = {}
      parameterEntries.forEach((entry, index) => {
        const previous = parameterEntries[index - 1]
        const trend = !previous ? null : entry.value > previous.value ? 'up' : entry.value < previous.value ? 'down' : null
        comparativeEntries[parameter._id][entry.recordedDate.slice(0, 10)] = { value: entry.value, trend }
      })
    }

    return withLatency({
      parameters: parameters.map((entry) => ({
        id: entry._id,
        name: entry.name,
        unit: entry.unit,
        normalMin: entry.normalMin,
        normalMax: entry.normalMax,
      })),
      dates,
      entries: comparativeEntries,
    })
  },

  getPatientChartData: async (patientId: string, parameterIds: string[]) => {
    const entries = loadDb().parameterEntriesByPatient[patientId] || []
    const pointsByDate = new Map<string, ChartDataPoint>()

    for (const entry of entries.filter((item) => parameterIds.includes(item.parameterId))) {
      const key = entry.recordedDate.slice(0, 10)
      const existing = pointsByDate.get(key) || { date: key, values: {} }
      existing.values[entry.parameterId] = entry.value
      pointsByDate.set(key, existing)
    }

    return withLatency([...pointsByDate.values()].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()))
  },

  getFormsByThesis: async (thesisId: string) => withLatency(loadDb().formsByThesis[thesisId] || []),

  createForm: async (thesisId: string, data: Partial<FormTemplate>) => {
    const form: FormTemplate = {
      _id: makeId('form'),
      title: data.title || 'Untitled Form',
      fields: data.fields || [],
      schedule: data.schedule || [],
      createdBy: findUserByToken().id,
      createdAt: new Date().toISOString(),
    }

    updateDb((db) => {
      if (!db.formsByThesis[thesisId]) db.formsByThesis[thesisId] = []
      db.formsByThesis[thesisId].unshift(form)
    })

    return withLatency(form)
  },

  updateForm: async (id: string, data: Partial<FormTemplate>) => {
    let updated: FormTemplate | undefined
    updateDb((db) => {
      for (const thesisId of Object.keys(db.formsByThesis)) {
        const form = db.formsByThesis[thesisId].find((entry) => entry._id === id)
        if (!form) continue
        Object.assign(form, data)
        updated = form
        break
      }
    })
    return updated ? withLatency(updated) : rejectWithStatus(404, 'Form not found')
  },

  sendFormLink: async (formId: string, data: { patientId: string; timepoint: string; expiresInDays: number }) => {
    const db = loadDb()
    const template = Object.values(db.formsByThesis).flat().find((entry) => entry._id === formId)
    if (!template) return rejectWithStatus(404, 'Form not found')

    const link: FormLink = {
      _id: makeId('form-link'),
      formTemplateId: { _id: template._id, title: template.title },
      patientId: data.patientId,
      token: makeId('public-form'),
      expiresAt: new Date(Date.now() + data.expiresInDays * 24 * 60 * 60 * 1000).toISOString(),
      timepoint: data.timepoint,
      status: 'pending',
      sentAt: new Date().toISOString(),
    }

    updateDb((draft) => {
      draft.formLinks.unshift(link)
    })

    return withLatency(link)
  },

  getPatientLinks: async (patientId: string) => withLatency(loadDb().formLinks.filter((entry) => entry.patientId === patientId)),

  getPublicForm: async (token: string) => {
    const db = loadDb()
    const link = db.formLinks.find((entry) => entry.token === token)
    if (!link) return rejectWithStatus(404, 'Form not found')
    if (link.status === 'expired' || new Date(link.expiresAt).getTime() < Date.now()) {
      return rejectWithStatus(410, 'Form link expired')
    }

    const formId = typeof link.formTemplateId === 'string' ? link.formTemplateId : link.formTemplateId._id
    const formTemplate = Object.values(db.formsByThesis).flat().find((entry) => entry._id === formId)
    const patient = db.patients.find((entry) => entry._id === link.patientId)
    if (!formTemplate || !patient) return rejectWithStatus(404, 'Form not found')

    return withLatency({ formTemplate, patient, timepoint: link.timepoint })
  },

  submitPublicForm: async (token: string, data: Record<string, unknown>) => {
    const db = loadDb()
    const link = db.formLinks.find((entry) => entry.token === token)
    if (!link) return rejectWithStatus(404, 'Form not found')

    updateDb((draft) => {
      const target = draft.formLinks.find((entry) => entry.token === token)
      if (target) {
        target.status = 'completed'
        target.completedAt = new Date().toISOString()
      }
      draft.notifications.unshift({
        _id: makeId('notif'),
        type: 'form_response',
        title: 'Patient form submitted',
        message: `A patient completed the ${link.timepoint} form.`,
        read: false,
        actionUrl: `/patients/${link.patientId}`,
        createdAt: new Date().toISOString(),
      })
    })

    return withLatency({ success: true, data })
  },

  uploadFile: async (patientId: string, file: File, category: string, visitDate?: string) => {
    const created: PatientFile = {
      _id: makeId('file'),
      name: file.name,
      url: typeof window !== 'undefined' ? window.URL.createObjectURL(file) : '#',
      category: (category as PatientFile['category']) || 'other',
      mimeType: file.type || 'application/octet-stream',
      size: file.size,
      visitDate,
      uploadedBy: findUserByToken().name,
      uploadedAt: new Date().toISOString(),
    }

    updateDb((db) => {
      if (!db.filesByPatient[patientId]) db.filesByPatient[patientId] = []
      db.filesByPatient[patientId].unshift(created)
    })

    return withLatency(created)
  },

  getFilesByPatient: async (patientId: string, category?: string) => {
    let items = loadDb().filesByPatient[patientId] || []
    if (category) items = items.filter((entry) => entry.category === category)
    return withLatency(items)
  },

  deleteFile: async (id: string) => {
    updateDb((db) => {
      for (const patientId of Object.keys(db.filesByPatient)) {
        db.filesByPatient[patientId] = db.filesByPatient[patientId].filter((entry) => entry._id !== id)
      }
    })
    return withLatency({ success: true })
  },

  getNotifications: async (params?: { unreadOnly?: string; page?: number; limit?: number }) => {
    let items = [...loadDb().notifications]
    if (params?.unreadOnly === 'true') items = items.filter((entry) => !entry.read)
    items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    return withLatency(paginate(items, params?.page, params?.limit || 10))
  },

  markNotificationRead: async (id: string) => {
    let updated: Notification | undefined
    updateDb((db) => {
      const notification = db.notifications.find((entry) => entry._id === id)
      if (!notification) return
      notification.read = true
      updated = notification
    })
    return updated ? withLatency(updated) : rejectWithStatus(404, 'Notification not found')
  },
}
