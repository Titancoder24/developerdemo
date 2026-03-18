import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Plus, Terminal, Code, Globe, MoreVertical } from 'lucide-react'
import { useProjectStore } from '@/stores/useProjectStore'
import { formatRelativeTime } from '@/lib/utils'

const captureTypeIcon = {
  terminal: Terminal,
  code: Code,
  web: Globe,
  mixed: Code,
}

export function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { projects, getDemosForProject } = useProjectStore()
  const project = projects.find(p => p.id === id)
  const demos = id ? getDemosForProject(id) : []

  if (!project) {
    return (
      <div className="p-6 text-center text-foreground-muted">
        <p>Project not found</p>
        <button onClick={() => navigate('/projects')} className="mt-2 text-accent hover:text-accent-hover">Back to projects</button>
      </div>
    )
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate('/projects')} className="p-1.5 text-foreground-muted hover:text-foreground rounded-sm transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-xl font-semibold text-foreground">{project.name}</h1>
          <p className="text-sm text-foreground-muted">{project.description || 'No description'}</p>
        </div>
        <div className="flex-1" />
        <button
          onClick={() => navigate('/recorder')}
          className="flex items-center gap-2 px-3 py-1.5 bg-accent hover:bg-accent-hover text-white rounded-sm text-sm font-medium transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Demo
        </button>
      </div>

      {demos.length === 0 ? (
        <div className="text-center py-16 text-foreground-muted">
          <p>No demos in this project yet</p>
          <button onClick={() => navigate('/recorder')} className="mt-2 text-accent hover:text-accent-hover text-sm">Create your first demo</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {demos.map(demo => {
            const Icon = captureTypeIcon[demo.captureType]
            return (
              <div
                key={demo.id}
                onClick={() => navigate(`/editor/${demo.id}`)}
                className="bg-background-elevated border border-border rounded-md p-4 hover:border-border-hover cursor-pointer transition-colors"
              >
                <div className="h-24 bg-background rounded-sm mb-3 flex items-center justify-center border border-border">
                  <Icon className="w-6 h-6 text-foreground-subtle" />
                </div>
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-medium text-foreground text-sm">{demo.name}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-accent-muted text-accent text-xs rounded-sm capitalize">
                        {demo.captureType}
                      </span>
                      <span className="text-xs text-foreground-subtle">{demo.steps.length} steps</span>
                      <span className="text-xs text-foreground-subtle">{formatRelativeTime(demo.updatedAt)}</span>
                    </div>
                  </div>
                  <button
                    onClick={e => e.stopPropagation()}
                    className="p-1 text-foreground-subtle hover:text-foreground rounded-sm transition-colors"
                  >
                    <MoreVertical className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
