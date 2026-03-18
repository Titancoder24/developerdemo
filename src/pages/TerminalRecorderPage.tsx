import { useState, useRef, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Circle, Pause, Square, Flag, ArrowLeft } from 'lucide-react'
import { useRecordingStore } from '@/stores/useRecordingStore'
import { useProjectStore } from '@/stores/useProjectStore'
import { formatDuration, generateId, platform } from '@/lib/utils'
import type { Demo, Step, TerminalStepContent } from '@/types'

export function TerminalRecorderPage() {
  const navigate = useNavigate()
  const terminalRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const {
    isRecording, isPaused, duration, events, markers,
    startRecording, pauseRecording, resumeRecording, stopRecording,
    addMarker, addEvent, updateDuration, reset,
  } = useRecordingStore()
  const { projects, addDemo } = useProjectStore()

  const [shell, setShell] = useState('bash')
  const [fontSize, setFontSize] = useState(14)
  const [terminalOutput, setTerminalOutput] = useState<string[]>([
    '$ Welcome to DevDemo Terminal Recorder',
    `$ Running in ${platform} mode${platform === 'web' ? ' (simulated)' : ''}`,
    '$ Type commands below and press Enter to simulate output',
    '',
  ])
  const [currentInput, setCurrentInput] = useState('')
  const [stepTitles, setStepTitles] = useState<Record<number, string>>({})

  // Duration timer
  useEffect(() => {
    if (!isRecording || isPaused) return
    const interval = setInterval(updateDuration, 100)
    return () => clearInterval(interval)
  }, [isRecording, isPaused, updateDuration])

  // Auto-scroll terminal
  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight
    }
  }, [terminalOutput])

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      if (!currentInput.trim()) return

      const command = currentInput.trim()
      const timestamp = duration

      // Add input event
      addEvent({ timestamp, type: 'input', data: command + '\n' })

      // Simulate output
      let output = `$ ${command}\n`
      if (command === 'ls') output += 'README.md  package.json  src/  node_modules/\n'
      else if (command === 'pwd') output += '/home/user/project\n'
      else if (command === 'whoami') output += 'developer\n'
      else if (command.startsWith('echo ')) output += command.slice(5) + '\n'
      else if (command === 'date') output += new Date().toString() + '\n'
      else if (command === 'clear') { setTerminalOutput([]); setCurrentInput(''); return }
      else output += `Command executed: ${command}\n`

      addEvent({ timestamp: timestamp + 200, type: 'output', data: output })
      setTerminalOutput(prev => [...prev, output])
      setCurrentInput('')
    }
  }, [currentInput, duration, addEvent])

  const handleStop = () => {
    stopRecording()
    // Create a demo from the recording
    const projectId = projects[0]?.id || 'proj-1'
    const markerTimes = [0, ...markers]
    const steps: Step[] = markerTimes.map((markerTime, i) => {
      const nextMarker = markerTimes[i + 1] || duration
      const stepEvents = events.filter(e => e.timestamp >= markerTime && e.timestamp < nextMarker)
      const inputEvents = stepEvents.filter(e => e.type === 'input')
      const command = inputEvents.map(e => e.data.trim()).join('; ') || 'Step ' + (i + 1)

      const content: TerminalStepContent = {
        events: stepEvents.map(e => ({ ...e, timestamp: e.timestamp - markerTime })),
        command,
        shellType: shell,
      }

      return {
        id: generateId(),
        index: i,
        title: stepTitles[markerTime] || `Step ${i + 1}`,
        type: 'terminal' as const,
        annotation: '',
        content,
        timing: { delayBefore: 0, duration: nextMarker - markerTime, typingSpeed: 50, autoAdvance: false },
        appearance: { calloutPosition: 'bottom' as const, calloutStyle: 'card' as const, backgroundDim: false },
        interactive: false,
      }
    })

    const demo: Demo = {
      id: generateId(),
      projectId,
      name: 'Terminal Recording',
      description: 'Recorded terminal session',
      captureType: 'terminal',
      steps,
      settings: { brandColor: '#FF6C37', showStepCounter: true, showProgressBar: true, allowKeyboardNavigation: true, playbackSpeed: 1 },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    addDemo(projectId, demo)
    reset()
    navigate(`/editor/${demo.id}`)
  }

  return (
    <div className="h-full flex flex-col">
      {/* Top bar */}
      <div className="flex items-center gap-3 px-4 py-2 border-b border-border bg-background-elevated shrink-0">
        <button onClick={() => { reset(); navigate('/recorder') }} className="p-1 text-foreground-muted hover:text-foreground">
          <ArrowLeft className="w-4 h-4" />
        </button>
        <span className="text-sm font-medium text-foreground">Terminal Recorder</span>
        <div className="flex-1" />
        {platform === 'web' && (
          <span className="text-xs text-warning bg-warning/10 px-2 py-0.5 rounded-sm">Browser Mode — Simulated Terminal</span>
        )}
        <select
          value={shell}
          onChange={e => setShell(e.target.value)}
          className="bg-background-input border border-border rounded-sm px-2 py-1 text-xs text-foreground"
        >
          <option value="bash">bash</option>
          <option value="zsh">zsh</option>
          <option value="powershell">PowerShell</option>
          <option value="fish">fish</option>
        </select>
        <input
          type="range"
          min="10"
          max="20"
          value={fontSize}
          onChange={e => setFontSize(Number(e.target.value))}
          className="w-20 accent-accent"
        />
        <span className="text-xs text-foreground-muted">{fontSize}px</span>
      </div>

      {/* Terminal */}
      <div className="flex-1 overflow-hidden flex flex-col" style={{ minHeight: 0 }}>
        <div
          ref={terminalRef}
          className="flex-1 overflow-auto p-4 font-mono"
          style={{
            backgroundColor: 'var(--color-terminal-bg)',
            color: 'var(--color-terminal-fg)',
            fontSize: `${fontSize}px`,
          }}
          onClick={() => inputRef.current?.focus()}
        >
          {terminalOutput.map((line, i) => (
            <pre key={i} className="whitespace-pre-wrap">{line}</pre>
          ))}
          {isRecording && (
            <div className="flex items-center">
              <span className="text-accent">$ </span>
              <textarea
                ref={inputRef}
                value={currentInput}
                onChange={e => setCurrentInput(e.target.value)}
                onKeyDown={handleKeyDown}
                className="flex-1 bg-transparent outline-none resize-none font-mono text-terminal-fg"
                style={{ fontSize: `${fontSize}px`, lineHeight: '1.5' }}
                rows={1}
                autoFocus
              />
            </div>
          )}
        </div>
      </div>

      {/* Recording Controls */}
      <div className="border-t border-border bg-background-elevated shrink-0">
        <div className="flex items-center gap-3 px-4 py-3">
          {!isRecording ? (
            <button
              onClick={() => startRecording('terminal')}
              className="w-10 h-10 rounded-full bg-danger hover:bg-danger/90 flex items-center justify-center transition-colors"
              title="Start Recording"
            >
              <Circle className="w-5 h-5 text-white fill-white" />
            </button>
          ) : (
            <>
              <button
                onClick={isPaused ? resumeRecording : pauseRecording}
                className="w-10 h-10 rounded-full bg-background-active hover:bg-background-hover flex items-center justify-center border border-border transition-colors"
                title={isPaused ? 'Resume' : 'Pause'}
              >
                <Pause className="w-5 h-5 text-foreground" />
              </button>
              <button
                onClick={handleStop}
                className="w-10 h-10 rounded-full bg-background-active hover:bg-background-hover flex items-center justify-center border border-border transition-colors"
                title="Stop"
              >
                <Square className="w-4 h-4 text-foreground fill-foreground" />
              </button>
              <button
                onClick={addMarker}
                className="flex items-center gap-2 px-3 py-2 bg-accent hover:bg-accent-hover text-white rounded-sm text-sm transition-colors"
                title="Mark Step"
              >
                <Flag className="w-4 h-4" />
                Mark Step
              </button>
            </>
          )}

          <div className="flex-1" />
          <span className="font-mono text-lg text-foreground">{formatDuration(duration)}</span>
        </div>

        {/* Timeline / Step Markers */}
        {(isRecording || markers.length > 0) && (
          <div className="px-4 pb-3">
            {/* Timeline bar */}
            <div className="relative h-2 bg-background rounded-full mb-3">
              <div
                className="absolute left-0 top-0 h-full bg-accent rounded-full transition-all"
                style={{ width: duration > 0 ? '100%' : '0%' }}
              />
              {markers.map((marker, i) => (
                <div
                  key={i}
                  className="absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-accent border-2 border-background-elevated rounded-full"
                  style={{ left: duration > 0 ? `${(marker / duration) * 100}%` : '0%' }}
                  title={`Step marker at ${formatDuration(marker)}`}
                />
              ))}
            </div>

            {/* Marker list */}
            {markers.length > 0 && (
              <div className="space-y-1 max-h-32 overflow-auto">
                {markers.map((marker, i) => (
                  <div key={i} className="flex items-center gap-3 text-sm">
                    <span className="text-xs text-foreground-subtle w-8">#{i + 1}</span>
                    <span className="text-xs text-foreground-muted font-mono w-16">{formatDuration(marker)}</span>
                    <input
                      type="text"
                      placeholder={`Step ${i + 2}`}
                      value={stepTitles[marker] || ''}
                      onChange={e => setStepTitles(prev => ({ ...prev, [marker]: e.target.value }))}
                      className="flex-1 bg-background-input border border-border rounded-sm px-2 py-0.5 text-xs text-foreground focus:outline-none focus:border-border-focus"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
