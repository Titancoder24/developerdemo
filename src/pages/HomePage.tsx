import { useNavigate } from 'react-router-dom'
import { Plus, Upload, MoreVertical, Terminal, Code, Globe, Play, Download, Copy, Trash2 } from 'lucide-react'
import { useProjectStore } from '@/stores/useProjectStore'
import { formatRelativeTime } from '@/lib/utils'
import { cn } from '@/lib/utils'
import { useState, useRef, useEffect } from 'react'

function DemoCardMenu({ onEdit, onPreview, onExport, onDuplicate, onDelete }: {
  onEdit: () => void; onPreview: () => void; onExport: () => void; onDuplicate: () => void; onDelete: () => void
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [open])

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={e => { e.stopPropagation(); setOpen(!open) }}
        className="p-1 rounded-sm hover:bg-background-hover text-foreground-muted hover:text-foreground transition-colors"
      >
        <MoreVertical className="w-4 h-4" />
      </button>
      {open && (
        <div className="absolute right-0 top-full mt-1 w-48 bg-background-elevated border border-border rounded-md shadow-lg z-50 py-1">
          {[
            { icon: Play, label: 'Open in Editor', action: onEdit },
            { icon: Play, label: 'Preview', action: onPreview },
            { icon: Download, label: 'Export', action: onExport },
            { icon: Copy, label: 'Duplicate', action: onDuplicate },
            { icon: Trash2, label: 'Delete', action: onDelete },
          ].map(item => (
            <button
              key={item.label}
              onClick={e => { e.stopPropagation(); item.action(); setOpen(false) }}
              className={cn(
                'w-full flex items-center gap-2 px-3 py-1.5 text-sm text-foreground-muted hover:text-foreground hover:bg-background-hover transition-colors',
                item.label === 'Delete' && 'text-danger hover:text-danger'
              )}
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

const captureTypeIcon = {
  terminal: Terminal,
  code: Code,
  web: Globe,
  mixed: Code,
}

export function HomePage() {
  const navigate = useNavigate()
  const { projects, getAllDemos, deleteDemo } = useProjectStore()
  const allDemos = getAllDemos()
  const recentDemos = allDemos
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 6)

  const totalSteps = allDemos.reduce((sum, d) => sum + d.steps.length, 0)
  const hasProjects = projects.length > 0

  return (
    <div className="p-6 max-w-6xl mx-auto">
      {/* Hero / Quick Start */}
      <div className={cn(
        'rounded-md border border-border bg-gradient-to-r from-background-elevated to-background-hover p-8 mb-8',
        hasProjects && 'p-4'
      )}>
        {!hasProjects ? (
          <>
            <h1 className="text-2xl font-semibold text-foreground mb-2">
              Create your first interactive demo
            </h1>
            <p className="text-foreground-muted mb-6 max-w-2xl">
              Record terminal sessions, code walkthroughs, or web UI flows and turn them into
              shareable interactive experiences.
            </p>
          </>
        ) : null}
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/recorder')}
            className="flex items-center gap-2 px-4 py-2 bg-accent hover:bg-accent-hover text-white rounded-sm text-sm font-medium transition-colors"
          >
            <Plus className="w-4 h-4" />
            New Demo
          </button>
          <button
            onClick={() => navigate('/projects')}
            className="flex items-center gap-2 px-4 py-2 border border-border hover:border-border-hover text-foreground rounded-sm text-sm transition-colors"
          >
            <Upload className="w-4 h-4" />
            Import Demo
          </button>
        </div>
      </div>

      {/* Recent Demos Grid */}
      {recentDemos.length > 0 && (
        <>
          <h2 className="text-lg font-semibold text-foreground mb-4">Recent Demos</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
            {recentDemos.map(demo => {
              const Icon = captureTypeIcon[demo.captureType]
              return (
                <div
                  key={demo.id}
                  onClick={() => navigate(`/editor/${demo.id}`)}
                  className="bg-background-elevated border border-border rounded-md p-4 hover:border-border-hover cursor-pointer transition-colors group"
                >
                  {/* Thumbnail placeholder */}
                  <div className="h-32 bg-background rounded-sm mb-3 flex items-center justify-center border border-border">
                    <Icon className="w-8 h-8 text-foreground-subtle" />
                  </div>

                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-foreground truncate">{demo.name}</h3>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-accent-muted text-accent text-xs rounded-sm capitalize">
                          <Icon className="w-3 h-3" />
                          {demo.captureType}
                        </span>
                        <span className="text-xs text-foreground-subtle">
                          {formatRelativeTime(demo.updatedAt)}
                        </span>
                        <span className="text-xs text-foreground-subtle">
                          {demo.steps.length} steps
                        </span>
                      </div>
                    </div>
                    <DemoCardMenu
                      onEdit={() => navigate(`/editor/${demo.id}`)}
                      onPreview={() => navigate(`/preview/${demo.id}`)}
                      onExport={() => navigate(`/export/${demo.id}`)}
                      onDuplicate={() => {}}
                      onDelete={() => deleteDemo(demo.projectId, demo.id)}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </>
      )}

      {/* Statistics */}
      <h2 className="text-lg font-semibold text-foreground mb-4">Overview</h2>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Demos', value: allDemos.length },
          { label: 'Total Steps', value: totalSteps },
          { label: 'Projects', value: projects.length },
          { label: 'Exports', value: 0 },
        ].map(stat => (
          <div key={stat.label} className="bg-background-elevated border border-border rounded-md p-4">
            <div className="text-2xl font-bold text-foreground">{stat.value}</div>
            <div className="text-sm text-foreground-muted mt-1">{stat.label}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
