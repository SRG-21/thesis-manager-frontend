import { Link, useLocation } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/store/auth-store'
import { useUIStore } from '@/store/ui-store'
import {
  LayoutDashboard, BookOpen, Users, Table2, FileText,
  Link2, BarChart3, FolderOpen, ChevronLeft
} from 'lucide-react'
import { Button } from '@/components/ui/button'

const navItems = [
  { label: 'Dashboard', icon: LayoutDashboard, href: '/', roles: ['super_admin', 'admin', 'doctor', 'collaborator'] },
  { label: 'Theses', icon: BookOpen, href: '/theses', roles: ['super_admin', 'admin', 'doctor', 'collaborator'] },
  { label: 'Patients', icon: Users, href: '/patients', roles: ['admin', 'doctor', 'collaborator'] },
  { label: 'Data View', icon: Table2, href: '/data-view', roles: ['admin', 'doctor', 'collaborator'] },
  { label: 'Forms', icon: FileText, href: '/forms', roles: ['admin', 'doctor'] },
  { label: 'Form Links', icon: Link2, href: '/form-links', roles: ['admin', 'doctor'] },
  { label: 'Charts', icon: BarChart3, href: '/charts', roles: ['admin', 'doctor', 'collaborator'] },
  { label: 'Files', icon: FolderOpen, href: '/files', roles: ['admin', 'doctor', 'collaborator'] },
]

export function Sidebar() {
  const location = useLocation()
  const user = useAuthStore((s) => s.user)
  const { sidebarOpen, toggleSidebar } = useUIStore()

  const filteredNav = navItems.filter(item =>
    user?.role ? item.roles.includes(user.role) : false
  )

  return (
    <aside className={cn(
      "fixed left-0 top-0 z-40 h-screen border-r bg-sidebar-background transition-all duration-300",
      sidebarOpen ? "w-64" : "w-16"
    )}>
      <div className="flex h-14 items-center justify-between border-b px-4">
        {sidebarOpen && (
          <Link to="/" className="flex items-center gap-2 font-semibold text-sidebar-foreground">
            <BookOpen className="h-5 w-5" />
            <span>Thesis Manager</span>
          </Link>
        )}
        <Button variant="ghost" size="icon" onClick={toggleSidebar} className="ml-auto">
          <ChevronLeft className={cn("h-4 w-4 transition-transform", !sidebarOpen && "rotate-180")} />
        </Button>
      </div>
      <nav className="flex flex-col gap-1 p-2">
        {filteredNav.map((item) => {
          const isActive = location.pathname === item.href || location.pathname.startsWith(item.href + '/')
          return (
            <Link
              key={item.href}
              to={item.href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground hover:bg-sidebar-accent/50"
              )}
            >
              <item.icon className="h-4 w-4 shrink-0" />
              {sidebarOpen && <span>{item.label}</span>}
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}
