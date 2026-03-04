import { lazy, Suspense, useEffect } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'sonner'
import { AppShell } from '@/components/layout/app-shell'
import { ProtectedRoute } from '@/components/layout/protected-route'
import { Skeleton } from '@/components/ui/skeleton'
import { TooltipProvider } from '@/components/ui/tooltip'
import { useUIStore } from '@/store/ui-store'

const LoginPage = lazy(() => import('@/pages/auth/login'))
const RegisterPage = lazy(() => import('@/pages/auth/register'))
const DashboardPage = lazy(() => import('@/pages/dashboard'))
const ThesisListPage = lazy(() => import('@/pages/thesis/list'))
const CreateThesisPage = lazy(() => import('@/pages/thesis/create'))
const ThesisDetailPage = lazy(() => import('@/pages/thesis/detail'))
const ProformaWizardPage = lazy(() => import('@/pages/thesis/proforma-wizard'))
const PatientListPage = lazy(() => import('@/pages/patients/list'))
const PatientDetailPage = lazy(() => import('@/pages/patients/detail'))
const DataViewPage = lazy(() => import('@/pages/data-view'))
const FormsPage = lazy(() => import('@/pages/forms'))
const PublicFormPage = lazy(() => import('@/pages/public/form'))
const ChartsPage = lazy(() => import('@/pages/charts'))
const FilesPage = lazy(() => import('@/pages/files'))
const NotificationsPage = lazy(() => import('@/pages/notifications'))

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30000, retry: 1 } },
})

function PageLoader() {
  return <div className="space-y-4 p-6"><Skeleton className="h-8 w-64" /><Skeleton className="h-64" /></div>
}

function ThemeInit({ children }: { children: React.ReactNode }) {
  const theme = useUIStore((s) => s.theme)
  useEffect(() => { document.documentElement.classList.toggle('dark', theme === 'dark') }, [theme])
  return <>{children}</>
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <ThemeInit>
          <BrowserRouter>
            <Suspense fallback={<PageLoader />}>
              <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/f/:token" element={<PublicFormPage />} />
                <Route element={<ProtectedRoute><AppShell /></ProtectedRoute>}>
                  <Route path="/" element={<DashboardPage />} />
                  <Route path="/theses" element={<ThesisListPage />} />
                  <Route path="/theses/new" element={<CreateThesisPage />} />
                  <Route path="/theses/:id" element={<ThesisDetailPage />} />
                  <Route path="/theses/:id/edit" element={<CreateThesisPage />} />
                  <Route path="/theses/:id/proforma" element={<ProformaWizardPage />} />
                  <Route path="/patients" element={<PatientListPage />} />
                  <Route path="/patients/:id" element={<PatientDetailPage />} />
                  <Route path="/data-view" element={<DataViewPage />} />
                  <Route path="/forms" element={<FormsPage />} />
                  <Route path="/form-links" element={<FormsPage />} />
                  <Route path="/charts" element={<ChartsPage />} />
                  <Route path="/files" element={<FilesPage />} />
                  <Route path="/notifications" element={<NotificationsPage />} />
                </Route>
              </Routes>
            </Suspense>
          </BrowserRouter>
          <Toaster position="top-right" richColors />
        </ThemeInit>
      </TooltipProvider>
    </QueryClientProvider>
  )
}
