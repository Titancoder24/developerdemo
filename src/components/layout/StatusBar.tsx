import { useRecordingStore } from '@/stores/useRecordingStore'
import { platform } from '@/lib/utils'

export function StatusBar() {
  const { captureType, isRecording, duration } = useRecordingStore()

  return (
    <footer className="h-7 bg-background-elevated border-t border-border flex items-center px-4 text-xs text-foreground-subtle shrink-0">
      <div className="flex items-center gap-4 flex-1">
        {isRecording && captureType && (
          <span className="text-foreground-muted">
            Recording: <span className="text-foreground capitalize">{captureType}</span>
          </span>
        )}
        {isRecording && (
          <span className="text-foreground-muted font-mono">
            {Math.floor(duration / 1000)}s
          </span>
        )}
      </div>
      <div className="flex items-center gap-4">
        <span className="capitalize">{platform}</span>
        <span>v0.1.0</span>
      </div>
    </footer>
  )
}
