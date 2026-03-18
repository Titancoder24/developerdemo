import { Sun, Moon, Plus, Upload, Settings } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useUIStore } from '@/stores/useUIStore'
import { useRecordingStore } from '@/stores/useRecordingStore'
import { formatDuration } from '@/lib/utils'

export function TopBar() {
  const { theme, setTheme } = useUIStore()
  const { isRecording, duration } = useRecordingStore()
  const navigate = useNavigate()

  return (
    <header className="h-12 bg-background-elevated border-b border-border flex items-center px-4 shrink-0">
      <Link to="/" className="flex items-center gap-2 mr-6">
        <div className="w-7 h-7 bg-accent rounded-sm flex items-center justify-center">
          <span className="text-white font-bold text-sm">D</span>
        </div>
        <span className="font-semibold text-foreground text-base">DevDemo</span>
      </Link>

      <div className="flex-1" />

      <div className="flex items-center gap-2">
        {isRecording && (
          <div className="flex items-center gap-2 mr-4 text-sm">
            <span className="w-2.5 h-2.5 rounded-full bg-danger animate-pulse" />
            <span className="text-danger font-medium">REC</span>
            <span className="text-foreground-muted font-mono">{formatDuration(duration)}</span>
          </div>
        )}

        <button
          onClick={() => navigate('/recorder')}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-accent hover:bg-accent-hover text-white rounded-sm text-sm font-medium transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Demo
        </button>

        <button
          onClick={() => navigate('/projects')}
          className="p-2 text-foreground-muted hover:text-foreground hover:bg-background-hover rounded-sm transition-colors"
          title="Import"
        >
          <Upload className="w-4 h-4" />
        </button>

        <button
          onClick={() => navigate('/settings')}
          className="p-2 text-foreground-muted hover:text-foreground hover:bg-background-hover rounded-sm transition-colors"
          title="Settings"
        >
          <Settings className="w-4 h-4" />
        </button>

        <button
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="p-2 text-foreground-muted hover:text-foreground hover:bg-background-hover rounded-sm transition-colors"
          title="Toggle theme"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </div>
    </header>
  )
}
