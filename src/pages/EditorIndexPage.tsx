import { useNavigate } from 'react-router-dom'
import { useProjectStore } from '@/stores/useProjectStore'
import { Scissors, Terminal, Code, Globe } from 'lucide-react'
import { formatRelativeTime } from '@/lib/utils'

const captureTypeIcon = {
  terminal: Terminal,
  code: Code,
  web: Globe,
  mixed: Code,
}

export function EditorIndexPage() {
  const navigate = useNavigate()
  const { getAllDemos } = useProjectStore()
  const allDemos = getAllDemos().sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-xl font-semibold text-foreground mb-2">Editor</h1>
      <p className="text-foreground-muted mb-6">Select a demo to edit.</p>

      {allDemos.length === 0 ? (
        <div className="text-center py-16 text-foreground-muted">
          <Scissors className="w-12 h-12 mx-auto mb-3 text-foreground-subtle" />
          <p>No demos to edit</p>
          <button onClick={() => navigate('/recorder')} className="mt-2 text-accent hover:text-accent-hover text-sm">
            Create your first demo
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          {allDemos.map(demo => {
            const Icon = captureTypeIcon[demo.captureType]
            return (
              <div
                key={demo.id}
                onClick={() => navigate(`/editor/${demo.id}`)}
                className="flex items-center gap-3 px-4 py-3 bg-background-elevated border border-border rounded-md hover:border-border-hover cursor-pointer transition-colors"
              >
                <Icon className="w-5 h-5 text-foreground-subtle shrink-0" />
                <div className="flex-1 min-w-0">
                  <span className="text-sm text-foreground font-medium">{demo.name}</span>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs text-accent capitalize">{demo.captureType}</span>
                    <span className="text-xs text-foreground-subtle">{demo.steps.length} steps</span>
                  </div>
                </div>
                <span className="text-xs text-foreground-subtle">{formatRelativeTime(demo.updatedAt)}</span>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
