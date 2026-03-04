import { Outlet } from 'react-router-dom'
import { Sidebar } from './sidebar'
import { Header } from './header'
import { useUIStore } from '@/store/ui-store'

export function AppShell() {
  const sidebarOpen = useUIStore((s) => s.sidebarOpen)

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <Header />
      <main className={`transition-all duration-300 p-6 ${sidebarOpen ? 'ml-64' : 'ml-16'}`}>
        <Outlet />
      </main>
    </div>
  )
}
