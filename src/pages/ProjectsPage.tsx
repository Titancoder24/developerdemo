import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Plus, Grid, List, MoreVertical, Trash2, Copy, FolderOpen } from 'lucide-react'
import { useProjectStore } from '@/stores/useProjectStore'
import { formatRelativeTime, cn } from '@/lib/utils'

export function ProjectsPage() {
  const navigate = useNavigate()
  const { projects, createProject, deleteProject, getDemosForProject } = useProjectStore()
  const [search, setSearch] = useState('')
  const [view, setView] = useState<'grid' | 'list'>('grid')
  const [showNewDialog, setShowNewDialog] = useState(false)
  const [newProjectName, setNewProjectName] = useState('')
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null)

  const filtered = projects.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.description.toLowerCase().includes(search.toLowerCase())
  )

  const handleCreate = async () => {
    if (!newProjectName.trim()) return
    const project = await createProject(newProjectName.trim())
    setNewProjectName('')
    setShowNewDialog(false)
    navigate(`/projects/${project.id}`)
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-semibold text-foreground">Projects</h1>
        <button
          onClick={() => setShowNewDialog(true)}
          className="flex items-center gap-2 px-3 py-1.5 bg-accent hover:bg-accent-hover text-white rounded-sm text-sm font-medium transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Project
        </button>
      </div>

      <div className="flex items-center gap-3 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground-subtle" />
          <input
            type="text"
            placeholder="Search projects..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-background-input border border-border rounded-sm text-sm text-foreground placeholder:text-foreground-subtle focus:outline-none focus:border-border-focus transition-colors"
          />
        </div>
        <div className="flex border border-border rounded-sm">
          <button
            onClick={() => setView('grid')}
            className={cn('p-2 transition-colors', view === 'grid' ? 'bg-background-active text-foreground' : 'text-foreground-muted hover:text-foreground')}
          >
            <Grid className="w-4 h-4" />
          </button>
          <button
            onClick={() => setView('list')}
            className={cn('p-2 transition-colors', view === 'list' ? 'bg-background-active text-foreground' : 'text-foreground-muted hover:text-foreground')}
          >
            <List className="w-4 h-4" />
          </button>
        </div>
      </div>

      {view === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(project => {
            const demos = getDemosForProject(project.id)
            return (
              <div
                key={project.id}
                onClick={() => navigate(`/projects/${project.id}`)}
                className="bg-background-elevated border border-border rounded-md p-4 hover:border-border-hover cursor-pointer transition-colors"
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <FolderOpen className="w-5 h-5 text-accent" />
                    <h3 className="font-medium text-foreground">{project.name}</h3>
                  </div>
                  <button
                    onClick={e => { e.stopPropagation(); setDeleteConfirmId(project.id) }}
                    className="p-1 text-foreground-subtle hover:text-danger rounded-sm transition-colors"
                  >
                    <MoreVertical className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-sm text-foreground-muted mb-3 line-clamp-2">{project.description || 'No description'}</p>
                <div className="flex items-center gap-3 text-xs text-foreground-subtle">
                  <span>{demos.length} demos</span>
                  <span>{formatRelativeTime(project.updatedAt)}</span>
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="border border-border rounded-md overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="bg-background-elevated border-b border-border">
                <th className="text-left text-xs font-medium text-foreground-muted uppercase px-4 py-2">Name</th>
                <th className="text-left text-xs font-medium text-foreground-muted uppercase px-4 py-2">Demos</th>
                <th className="text-left text-xs font-medium text-foreground-muted uppercase px-4 py-2">Last Modified</th>
                <th className="text-right text-xs font-medium text-foreground-muted uppercase px-4 py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(project => {
                const demos = getDemosForProject(project.id)
                return (
                  <tr
                    key={project.id}
                    onClick={() => navigate(`/projects/${project.id}`)}
                    className="border-b border-border hover:bg-background-hover cursor-pointer transition-colors"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <FolderOpen className="w-4 h-4 text-accent" />
                        <span className="text-sm text-foreground">{project.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-foreground-muted">{demos.length}</td>
                    <td className="px-4 py-3 text-sm text-foreground-muted">{formatRelativeTime(project.updatedAt)}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={e => { e.stopPropagation() }}
                          className="p-1 text-foreground-subtle hover:text-foreground rounded-sm transition-colors"
                        >
                          <Copy className="w-4 h-4" />
                        </button>
                        <button
                          onClick={e => { e.stopPropagation(); setDeleteConfirmId(project.id) }}
                          className="p-1 text-foreground-subtle hover:text-danger rounded-sm transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {filtered.length === 0 && (
        <div className="text-center py-16 text-foreground-muted">
          <FolderOpen className="w-12 h-12 mx-auto mb-3 text-foreground-subtle" />
          <p>No projects found</p>
        </div>
      )}

      {/* New Project Dialog */}
      {showNewDialog && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setShowNewDialog(false)}>
          <div className="bg-background-elevated border border-border rounded-lg p-6 w-96 shadow-lg" onClick={e => e.stopPropagation()}>
            <h2 className="text-lg font-semibold text-foreground mb-4">New Project</h2>
            <input
              type="text"
              placeholder="Project name"
              value={newProjectName}
              onChange={e => setNewProjectName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleCreate()}
              autoFocus
              className="w-full px-3 py-2 bg-background-input border border-border rounded-sm text-sm text-foreground placeholder:text-foreground-subtle focus:outline-none focus:border-border-focus mb-4"
            />
            <div className="flex justify-end gap-2">
              <button onClick={() => setShowNewDialog(false)} className="px-3 py-1.5 text-sm text-foreground-muted hover:text-foreground transition-colors">Cancel</button>
              <button onClick={handleCreate} className="px-3 py-1.5 bg-accent hover:bg-accent-hover text-white text-sm rounded-sm transition-colors">Create</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteConfirmId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setDeleteConfirmId(null)}>
          <div className="bg-background-elevated border border-border rounded-lg p-6 w-96 shadow-lg" onClick={e => e.stopPropagation()}>
            <h2 className="text-lg font-semibold text-foreground mb-2">Delete Project</h2>
            <p className="text-sm text-foreground-muted mb-4">This will permanently delete the project and all its demos. This action cannot be undone.</p>
            <div className="flex justify-end gap-2">
              <button onClick={() => setDeleteConfirmId(null)} className="px-3 py-1.5 text-sm text-foreground-muted hover:text-foreground transition-colors">Cancel</button>
              <button onClick={() => { deleteProject(deleteConfirmId); setDeleteConfirmId(null) }} className="px-3 py-1.5 bg-danger hover:bg-danger/90 text-white text-sm rounded-sm transition-colors">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
