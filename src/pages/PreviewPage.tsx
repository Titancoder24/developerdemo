import { useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Play, Pause, RotateCcw, ChevronLeft } from 'lucide-react'
import { usePlaybackStore } from '@/stores/usePlaybackStore'
import { useProjectStore } from '@/stores/useProjectStore'
import { cn } from '@/lib/utils'
import type { Step, TerminalStepContent, CodeStepContent, WebStepContent, TextStepContent } from '@/types'

function StepRenderer({ step }: { step: Step }) {
  if (step.type === 'terminal') {
    const content = step.content as TerminalStepContent
    return (
      <div className="max-w-4xl mx-auto w-full">
        <div className="bg-terminal-bg rounded-lg border border-border overflow-hidden shadow-lg">
          <div className="flex items-center gap-2 px-4 py-2 bg-background-elevated border-b border-border">
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-danger/60" />
              <div className="w-3 h-3 rounded-full bg-warning/60" />
              <div className="w-3 h-3 rounded-full bg-success/60" />
            </div>
            <span className="text-xs text-foreground-muted ml-2">{content.shellType || 'terminal'}</span>
          </div>
          <div className="p-4 font-mono text-sm" style={{ color: 'var(--color-terminal-fg)' }}>
            {content.events.map((event, i) => (
              <pre key={i} className="whitespace-pre-wrap">
                {event.type === 'input' ? <span className="text-accent">$ {event.data}</span> : event.data}
              </pre>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (step.type === 'code') {
    const content = step.content as CodeStepContent
    return (
      <div className="max-w-4xl mx-auto w-full">
        <div className="bg-editor-bg rounded-lg border border-border overflow-hidden shadow-lg">
          {content.files.map((file, i) => (
            <div key={i}>
              <div className="px-4 py-1.5 bg-editor-gutter border-b border-border text-xs text-foreground-muted flex items-center gap-2">
                <span>{file.path}</span>
                <span className="text-foreground-subtle">({file.language})</span>
              </div>
              <pre className="p-4 font-mono text-sm text-foreground overflow-auto leading-relaxed">
                {file.content}
              </pre>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (step.type === 'web') {
    const content = step.content as WebStepContent
    return (
      <div className="max-w-4xl mx-auto w-full">
        {content.screenshotDataUri ? (
          <div className="relative rounded-lg border border-border overflow-hidden shadow-lg">
            <img src={content.screenshotDataUri} alt="Step" className="w-full" />
            {content.hotspots.map((h, i) => (
              <div
                key={i}
                className="absolute border-2 border-accent rounded-sm animate-pulse"
                style={{ left: h.x, top: h.y, width: h.width, height: h.height }}
              />
            ))}
          </div>
        ) : (
          <div className="bg-background-elevated rounded-lg border border-border p-16 text-center text-foreground-subtle">
            No screenshot available
          </div>
        )}
      </div>
    )
  }

  if (step.type === 'text') {
    const content = step.content as TextStepContent
    return (
      <div className="max-w-2xl mx-auto w-full">
        <div className="prose prose-invert max-w-none">
          <pre className="whitespace-pre-wrap text-foreground text-base leading-relaxed">{content.markdown}</pre>
        </div>
      </div>
    )
  }

  return null
}

export function PreviewPage() {
  const { demoId } = useParams<{ demoId: string }>()
  const navigate = useNavigate()
  const { getAllDemos } = useProjectStore()
  const {
    isPlaying, currentStepIndex, totalSteps,
    play, pause, nextStep, prevStep, goToStep, setTotalSteps, reset,
  } = usePlaybackStore()

  const demo = getAllDemos().find(d => d.id === demoId)

  useEffect(() => {
    if (demo) {
      setTotalSteps(demo.steps.length)
      reset()
    }
  }, [demo, setTotalSteps, reset])

  // Auto-advance when playing
  useEffect(() => {
    if (!isPlaying || !demo) return
    const step = demo.steps[currentStepIndex]
    if (!step) return
    const duration = step.timing.duration || 3000
    const timer = setTimeout(() => {
      if (currentStepIndex < demo.steps.length - 1) {
        nextStep()
      } else {
        pause()
      }
    }, duration)
    return () => clearTimeout(timer)
  }, [isPlaying, currentStepIndex, demo, nextStep, pause])

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); nextStep() }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); prevStep() }
    else if (e.key === 'Escape') navigate(-1)
  }, [nextStep, prevStep, navigate])

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyDown])

  if (!demo) {
    return (
      <div className="h-full flex items-center justify-center text-foreground-muted">
        Demo not found
      </div>
    )
  }

  const currentStep = demo.steps[currentStepIndex]
  const progress = totalSteps > 0 ? ((currentStepIndex + 1) / totalSteps) * 100 : 0

  return (
    <div className="h-full flex flex-col bg-background">
      {/* Control bar */}
      <div className="h-10 bg-background-elevated border-b border-border flex items-center px-4 shrink-0">
        <button onClick={() => navigate(-1)} className="p-1 text-foreground-muted hover:text-foreground mr-3">
          <ChevronLeft className="w-4 h-4" />
        </button>
        <span className="text-sm text-foreground font-medium mr-4">{demo.name}</span>
        <span className="text-xs text-foreground-muted mr-4">
          Step {currentStepIndex + 1} of {totalSteps}
        </span>
        <div className="flex-1 mx-4">
          <div className="h-1.5 bg-border rounded-full overflow-hidden">
            <div
              className="h-full bg-accent transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={prevStep} disabled={currentStepIndex === 0} className="p-1.5 text-foreground-muted hover:text-foreground disabled:opacity-30 transition-colors">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <button onClick={isPlaying ? pause : play} className="p-1.5 text-foreground-muted hover:text-foreground transition-colors">
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>
          <button onClick={nextStep} disabled={currentStepIndex >= totalSteps - 1} className="p-1.5 text-foreground-muted hover:text-foreground disabled:opacity-30 transition-colors">
            <ArrowRight className="w-4 h-4" />
          </button>
          <button onClick={reset} className="p-1.5 text-foreground-muted hover:text-foreground transition-colors ml-1">
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 overflow-auto flex flex-col">
        <div className="flex-1 flex items-center justify-center p-8">
          {currentStep ? (
            <div className="w-full">
              <StepRenderer step={currentStep} />
              {currentStep.annotation && (
                <div className={cn(
                  'mt-4 max-w-2xl mx-auto',
                  currentStep.appearance.calloutStyle === 'banner'
                    ? 'bg-accent-muted border border-accent/20 rounded-md p-4'
                    : currentStep.appearance.calloutStyle === 'tooltip'
                    ? 'bg-background-elevated border border-border rounded-md p-3 shadow-md'
                    : 'bg-background-elevated border border-border rounded-lg p-4 shadow-lg'
                )}>
                  <p className="text-sm text-foreground leading-relaxed">{currentStep.annotation}</p>
                </div>
              )}
            </div>
          ) : (
            <span className="text-foreground-subtle">No steps in this demo</span>
          )}
        </div>

        {/* Step navigation strip */}
        <div className="flex items-center justify-center gap-2 pb-4">
          {demo.steps.map((_, i) => (
            <button
              key={i}
              onClick={() => goToStep(i)}
              className={cn(
                'w-7 h-7 rounded-full text-xs font-medium transition-all',
                i === currentStepIndex
                  ? 'bg-accent text-white scale-110'
                  : i < currentStepIndex
                  ? 'bg-accent/30 text-accent'
                  : 'bg-border text-foreground-subtle hover:bg-border-hover'
              )}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
