import { Home, FolderOpen, CircleDot, Scissors, Download, ChevronLeft, ChevronRight } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { useUIStore } from '@/stores/useUIStore'
import { useProjectStore } from '@/stores/useProjectStore'
import { cn, formatRelativeTime } from '@/lib/utils'

const navItems = [
  { to: '/', icon: Home, label: 'Home' },
  { to: '/projects', icon: FolderOpen, label: 'Projects' },
  { to: '/recorder', icon: CircleDot, label: 'Recorder' },
  { to: '/editor', icon: Scissors, label: 'Editor' },
  { to: '/export', icon: Download, label: 'Export' },
]

export function Sidebar() {
  const { sidebarCollapsed, toggleSidebar } = useUIStore()
  const allDemos = useProjectStore(s => s.getAllDemos())
  const recentDemos = allDemos
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 5)

  return (
    <aside
      className={cn(
        'bg-background-elevated border-r border-border flex flex-col shrink-0 transition-all duration-200',
        sidebarCollapsed ? 'w-12' : 'w-[260px]'
      )}
    >
      <nav className="flex-1 py-2">
        {navItems.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 px-3 py-2 mx-1 rounded-sm text-sm transition-colors',
                isActive
                  ? 'text-accent bg-accent-muted'
                  : 'text-foreground-muted hover:text-foreground hover:bg-background-hover'
              )
            }
          >
            <item.icon className="w-5 h-5 shrink-0" />
            {!sidebarCollapsed && <span>{item.label}</span>}
          </NavLink>
        ))}

        {!sidebarCollapsed && recentDemos.length > 0 && (
          <>
            <div className="mt-6 mb-2 px-4">
              <span className="text-xs font-medium text-foreground-subtle uppercase tracking-wider">
                Recent Demos
              </span>
            </div>
            {recentDemos.map(demo => (
              <NavLink
                key={demo.id}
                to={`/editor/${demo.id}`}
                className="flex flex-col px-4 py-1.5 mx-1 rounded-sm text-sm text-foreground-muted hover:text-foreground hover:bg-background-hover transition-colors"
              >
                <span className="truncate">{demo.name}</span>
                <span className="text-xs text-foreground-subtle">{formatRelativeTime(demo.updatedAt)}</span>
              </NavLink>
            ))}
          </>
        )}
      </nav>

      <button
        onClick={toggleSidebar}
        className="p-3 border-t border-border text-foreground-muted hover:text-foreground transition-colors flex items-center justify-center"
      >
        {sidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
      </button>
    </aside>
  )
}
