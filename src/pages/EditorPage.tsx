import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  GripVertical, Plus, Trash2, Copy, ChevronDown, ChevronRight,
  Terminal, Code, Globe, Type, Save, Eye, Settings,
} from 'lucide-react'
import { useEditorStore } from '@/stores/useEditorStore'
import { useProjectStore } from '@/stores/useProjectStore'
import { cn, generateId } from '@/lib/utils'
import type { Step, TerminalStepContent, CodeStepContent, WebStepContent, TextStepContent } from '@/types'

const stepTypeIcons = {
  terminal: Terminal,
  code: Code,
  web: Globe,
  text: Type,
}

function createBlankStep(type: Step['type'], index: number): Step {
  const base = {
    id: generateId(),
    index,
    title: `New Step`,
    type,
    annotation: '',
    timing: { delayBefore: 0, duration: 0, typingSpeed: 50, autoAdvance: false },
    appearance: { calloutPosition: 'bottom' as const, calloutStyle: 'card' as const, backgroundDim: false },
    interactive: false,
  }

  switch (type) {
    case 'terminal':
      return { ...base, content: { events: [], command: '', shellType: 'bash' } satisfies TerminalStepContent }
    case 'code':
      return { ...base, content: { files: [{ path: 'main.ts', content: '', language: 'typescript' }], language: 'typescript' } satisfies CodeStepContent }
    case 'web':
      return { ...base, content: { screenshotPath: '', hotspots: [], url: '', viewport: { width: 1280, height: 720 } } satisfies WebStepContent }
    case 'text':
      return { ...base, content: { markdown: '' } satisfies TextStepContent }
  }
}

export function EditorPage() {
  const { demoId } = useParams<{ demoId: string }>()
  const navigate = useNavigate()
  const { activeDemo, activeStepIndex, isDirty, loadDemo, saveDemo, setActiveStep, updateStep, addStep, removeStep, reorderSteps, updateDemoMeta } = useEditorStore()
  const { getAllDemos } = useProjectStore()
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [propertiesExpanded, setPropertiesExpanded] = useState<Record<string, boolean>>({ annotation: true, timing: false, appearance: false, actions: false })

  useEffect(() => {
    if (!demoId) return
    const allDemos = getAllDemos()
    const demo = allDemos.find(d => d.id === demoId)
    if (demo) loadDemo(demo)
  }, [demoId, getAllDemos, loadDemo])

  if (!activeDemo) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-foreground-muted">
        <p className="mb-2">No demo selected</p>
        <button onClick={() => navigate('/projects')} className="text-accent hover:text-accent-hover text-sm">
          Browse projects
        </button>
      </div>
    )
  }

  const currentStep = activeDemo.steps[activeStepIndex]
  const StepIcon = currentStep ? stepTypeIcons[currentStep.type] : Type

  const toggleSection = (key: string) => {
    setPropertiesExpanded(prev => ({ ...prev, [key]: !prev[key] }))
  }

  const handleDragStep = (fromIndex: number, direction: 'up' | 'down') => {
    const toIndex = direction === 'up' ? fromIndex - 1 : fromIndex + 1
    if (toIndex < 0 || toIndex >= activeDemo.steps.length) return
    reorderSteps(fromIndex, toIndex)
    setActiveStep(toIndex)
  }

  return (
    <div className="h-full flex">
      {/* Left Panel — Step List */}
      <div className="w-60 border-r border-border bg-background-elevated flex flex-col shrink-0">
        <div className="px-3 py-2 border-b border-border flex items-center justify-between">
          <span className="text-sm font-medium text-foreground">Steps</span>
          <button
            onClick={() => setShowAddDialog(true)}
            className="p-1 text-foreground-muted hover:text-accent transition-colors"
            title="Add step"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-auto py-1">
          {activeDemo.steps.map((step, i) => {
            const Icon = stepTypeIcons[step.type]
            return (
              <div
                key={step.id}
                onClick={() => setActiveStep(i)}
                className={cn(
                  'flex items-center gap-2 px-2 py-1.5 mx-1 rounded-sm cursor-pointer text-sm transition-colors group',
                  i === activeStepIndex ? 'bg-accent-muted border border-accent/30' : 'hover:bg-background-hover border border-transparent'
                )}
              >
                <div className="flex flex-col opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={e => { e.stopPropagation(); handleDragStep(i, 'up') }}
                    className="text-foreground-subtle hover:text-foreground"
                    disabled={i === 0}
                  >
                    <GripVertical className="w-3 h-3" />
                  </button>
                </div>
                <Icon className="w-4 h-4 text-foreground-subtle shrink-0" />
                <div className="flex-1 min-w-0">
                  <span className="block truncate text-foreground">{step.title}</span>
                  <span className="text-xs text-foreground-subtle capitalize">{step.type}</span>
                </div>
              </div>
            )
          })}
        </div>

        {activeDemo.steps.length === 0 && (
          <div className="px-3 py-8 text-center text-foreground-subtle text-xs">
            No steps yet. Click + to add one.
          </div>
        )}
      </div>

      {/* Center Panel — Step Preview */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Step toolbar */}
        <div className="flex items-center gap-3 px-4 py-2 border-b border-border bg-background-elevated shrink-0">
          <input
            value={activeDemo.name}
            onChange={e => updateDemoMeta({ name: e.target.value })}
            className="text-base font-medium text-foreground bg-transparent outline-none flex-1"
          />
          <div className="flex items-center gap-2">
            {isDirty && <span className="text-xs text-warning">Unsaved changes</span>}
            <button onClick={saveDemo} className="p-1.5 text-foreground-muted hover:text-foreground transition-colors" title="Save">
              <Save className="w-4 h-4" />
            </button>
            <button onClick={() => navigate(`/preview/${activeDemo.id}`)} className="p-1.5 text-foreground-muted hover:text-foreground transition-colors" title="Preview">
              <Eye className="w-4 h-4" />
            </button>
            <button onClick={() => navigate(`/export/${activeDemo.id}`)} className="p-1.5 text-foreground-muted hover:text-foreground transition-colors" title="Export">
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>

        {currentStep ? (
          <div className="flex-1 flex flex-col">
            <div className="flex items-center gap-2 px-4 py-1.5 border-b border-border text-xs text-foreground-muted">
              <StepIcon className="w-3.5 h-3.5" />
              <span>Step {activeStepIndex + 1} of {activeDemo.steps.length}</span>
              <span className="inline-flex items-center px-1.5 py-0.5 bg-accent-muted text-accent rounded-sm capitalize">{currentStep.type}</span>
            </div>

            {/* Step content preview */}
            <div className="flex-1 overflow-auto p-4">
              {currentStep.type === 'terminal' && (
                <div className="bg-terminal-bg rounded-md p-4 font-mono text-sm" style={{ color: 'var(--color-terminal-fg)' }}>
                  {(currentStep.content as TerminalStepContent).events.map((event, i) => (
                    <pre key={i} className="whitespace-pre-wrap">
                      {event.type === 'input' ? <span className="text-accent">$ {event.data}</span> : event.data}
                    </pre>
                  ))}
                  {(currentStep.content as TerminalStepContent).events.length === 0 && (
                    <span className="text-foreground-subtle">No terminal events in this step</span>
                  )}
                </div>
              )}
              {currentStep.type === 'code' && (
                <div className="bg-editor-bg rounded-md overflow-hidden">
                  {(currentStep.content as CodeStepContent).files.map((file, i) => (
                    <div key={i}>
                      <div className="px-3 py-1 bg-editor-gutter text-xs text-foreground-muted border-b border-border">
                        {file.path}
                      </div>
                      <pre className="p-4 font-mono text-sm text-foreground overflow-auto">
                        {file.content || <span className="text-foreground-subtle">Empty file</span>}
                      </pre>
                    </div>
                  ))}
                </div>
              )}
              {currentStep.type === 'web' && (
                <div className="relative">
                  {(currentStep.content as WebStepContent).screenshotDataUri ? (
                    <div className="relative border border-border rounded-md overflow-hidden">
                      <img
                        src={(currentStep.content as WebStepContent).screenshotDataUri}
                        alt="Step screenshot"
                        className="w-full"
                      />
                      {(currentStep.content as WebStepContent).hotspots.map((h, i) => (
                        <div
                          key={i}
                          className="absolute border-2 border-accent bg-accent/10 rounded-sm"
                          style={{ left: h.x, top: h.y, width: h.width, height: h.height }}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="bg-background-elevated border border-border rounded-md p-8 text-center text-foreground-subtle">
                      No screenshot for this step
                    </div>
                  )}
                </div>
              )}
              {currentStep.type === 'text' && (
                <textarea
                  value={(currentStep.content as TextStepContent).markdown}
                  onChange={e => updateStep(activeStepIndex, {
                    content: { markdown: e.target.value } satisfies TextStepContent
                  })}
                  placeholder="Write step content in markdown..."
                  className="w-full h-64 p-4 bg-editor-bg rounded-md text-foreground font-mono text-sm resize-none outline-none border border-border focus:border-border-focus"
                />
              )}
            </div>
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center text-foreground-subtle text-sm">
            Select a step or add a new one to begin editing
          </div>
        )}
      </div>

      {/* Right Panel — Properties */}
      <div className="w-[280px] border-l border-border bg-background-elevated flex flex-col shrink-0 overflow-auto">
        {currentStep ? (
          <div className="p-3 space-y-1">
            {/* Step Title */}
            <div className="mb-3">
              <label className="text-xs text-foreground-muted block mb-1">Step Title</label>
              <input
                value={currentStep.title}
                onChange={e => updateStep(activeStepIndex, { title: e.target.value })}
                className="w-full bg-background-input border border-border rounded-sm px-2 py-1.5 text-sm text-foreground focus:outline-none focus:border-border-focus"
              />
            </div>

            {/* Annotation Section */}
            <div className="border border-border rounded-sm">
              <button
                onClick={() => toggleSection('annotation')}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm font-medium text-foreground hover:bg-background-hover transition-colors"
              >
                {propertiesExpanded.annotation ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                Annotation
              </button>
              {propertiesExpanded.annotation && (
                <div className="px-3 pb-3">
                  <textarea
                    value={currentStep.annotation}
                    onChange={e => updateStep(activeStepIndex, { annotation: e.target.value })}
                    placeholder="Add annotation (markdown)..."
                    className="w-full h-24 p-2 bg-background-input border border-border rounded-sm text-xs text-foreground resize-none outline-none focus:border-border-focus"
                  />
                </div>
              )}
            </div>

            {/* Timing Section */}
            <div className="border border-border rounded-sm">
              <button
                onClick={() => toggleSection('timing')}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm font-medium text-foreground hover:bg-background-hover transition-colors"
              >
                {propertiesExpanded.timing ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                Timing
              </button>
              {propertiesExpanded.timing && (
                <div className="px-3 pb-3 space-y-3">
                  <div>
                    <label className="text-xs text-foreground-muted block mb-1">Delay Before (ms)</label>
                    <input
                      type="number"
                      value={currentStep.timing.delayBefore}
                      onChange={e => updateStep(activeStepIndex, { timing: { ...currentStep.timing, delayBefore: Number(e.target.value) } })}
                      className="w-full bg-background-input border border-border rounded-sm px-2 py-1 text-xs text-foreground focus:outline-none focus:border-border-focus"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-foreground-muted block mb-1">Typing Speed (chars/sec)</label>
                    <input
                      type="range"
                      min="10"
                      max="200"
                      value={currentStep.timing.typingSpeed}
                      onChange={e => updateStep(activeStepIndex, { timing: { ...currentStep.timing, typingSpeed: Number(e.target.value) } })}
                      className="w-full accent-accent"
                    />
                    <span className="text-xs text-foreground-subtle">{currentStep.timing.typingSpeed} chars/sec</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <label className="text-xs text-foreground-muted">Auto-advance</label>
                    <button
                      onClick={() => updateStep(activeStepIndex, { timing: { ...currentStep.timing, autoAdvance: !currentStep.timing.autoAdvance } })}
                      className={cn(
                        'w-8 h-5 rounded-full transition-colors',
                        currentStep.timing.autoAdvance ? 'bg-accent' : 'bg-border'
                      )}
                    >
                      <div className={cn(
                        'w-3.5 h-3.5 rounded-full bg-white transition-transform mx-0.5',
                        currentStep.timing.autoAdvance && 'translate-x-3'
                      )} />
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Appearance Section */}
            <div className="border border-border rounded-sm">
              <button
                onClick={() => toggleSection('appearance')}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm font-medium text-foreground hover:bg-background-hover transition-colors"
              >
                {propertiesExpanded.appearance ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                Appearance
              </button>
              {propertiesExpanded.appearance && (
                <div className="px-3 pb-3 space-y-3">
                  <div>
                    <label className="text-xs text-foreground-muted block mb-1">Callout Position</label>
                    <div className="grid grid-cols-4 gap-1">
                      {(['top', 'bottom', 'left', 'right'] as const).map(pos => (
                        <button
                          key={pos}
                          onClick={() => updateStep(activeStepIndex, { appearance: { ...currentStep.appearance, calloutPosition: pos } })}
                          className={cn(
                            'px-2 py-1 text-xs rounded-sm capitalize transition-colors',
                            currentStep.appearance.calloutPosition === pos
                              ? 'bg-accent text-white'
                              : 'bg-background-input text-foreground-muted hover:text-foreground border border-border'
                          )}
                        >
                          {pos}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="text-xs text-foreground-muted block mb-1">Callout Style</label>
                    <div className="grid grid-cols-3 gap-1">
                      {(['tooltip', 'banner', 'card'] as const).map(style => (
                        <button
                          key={style}
                          onClick={() => updateStep(activeStepIndex, { appearance: { ...currentStep.appearance, calloutStyle: style } })}
                          className={cn(
                            'px-2 py-1 text-xs rounded-sm capitalize transition-colors',
                            currentStep.appearance.calloutStyle === style
                              ? 'bg-accent text-white'
                              : 'bg-background-input text-foreground-muted hover:text-foreground border border-border'
                          )}
                        >
                          {style}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <label className="text-xs text-foreground-muted">Background Dim</label>
                    <button
                      onClick={() => updateStep(activeStepIndex, { appearance: { ...currentStep.appearance, backgroundDim: !currentStep.appearance.backgroundDim } })}
                      className={cn(
                        'w-8 h-5 rounded-full transition-colors',
                        currentStep.appearance.backgroundDim ? 'bg-accent' : 'bg-border'
                      )}
                    >
                      <div className={cn(
                        'w-3.5 h-3.5 rounded-full bg-white transition-transform mx-0.5',
                        currentStep.appearance.backgroundDim && 'translate-x-3'
                      )} />
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Actions Section */}
            <div className="border border-border rounded-sm">
              <button
                onClick={() => toggleSection('actions')}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm font-medium text-foreground hover:bg-background-hover transition-colors"
              >
                {propertiesExpanded.actions ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                Actions
              </button>
              {propertiesExpanded.actions && (
                <div className="px-3 pb-3 space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-xs text-foreground-muted">Interactive "Try It"</label>
                    <button
                      onClick={() => updateStep(activeStepIndex, { interactive: !currentStep.interactive })}
                      className={cn(
                        'w-8 h-5 rounded-full transition-colors',
                        currentStep.interactive ? 'bg-accent' : 'bg-border'
                      )}
                    >
                      <div className={cn(
                        'w-3.5 h-3.5 rounded-full bg-white transition-transform mx-0.5',
                        currentStep.interactive && 'translate-x-3'
                      )} />
                    </button>
                  </div>

                  <div className="pt-2 border-t border-border space-y-2">
                    <button
                      onClick={() => {
                        const step = createBlankStep(currentStep.type, activeStepIndex + 1)
                        addStep(step, activeStepIndex + 1)
                      }}
                      className="w-full flex items-center gap-2 px-2 py-1.5 text-xs text-foreground-muted hover:text-foreground hover:bg-background-hover rounded-sm transition-colors"
                    >
                      <Plus className="w-3 h-3" /> Insert Step After
                    </button>
                    <button
                      onClick={() => {
                        const step = { ...currentStep, id: generateId() }
                        addStep(step, activeStepIndex + 1)
                      }}
                      className="w-full flex items-center gap-2 px-2 py-1.5 text-xs text-foreground-muted hover:text-foreground hover:bg-background-hover rounded-sm transition-colors"
                    >
                      <Copy className="w-3 h-3" /> Duplicate Step
                    </button>
                    <button
                      onClick={() => removeStep(activeStepIndex)}
                      className="w-full flex items-center gap-2 px-2 py-1.5 text-xs text-danger hover:bg-danger/10 rounded-sm transition-colors"
                    >
                      <Trash2 className="w-3 h-3" /> Delete Step
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="p-4 text-center text-foreground-subtle text-xs">
            Select a step to edit properties
          </div>
        )}
      </div>

      {/* Add Step Dialog */}
      {showAddDialog && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setShowAddDialog(false)}>
          <div className="bg-background-elevated border border-border rounded-lg p-6 w-80 shadow-lg" onClick={e => e.stopPropagation()}>
            <h2 className="text-lg font-semibold text-foreground mb-4">Add Step</h2>
            <div className="space-y-2">
              {(['terminal', 'code', 'web', 'text'] as const).map(type => {
                const Icon = stepTypeIcons[type]
                return (
                  <button
                    key={type}
                    onClick={() => {
                      const step = createBlankStep(type, activeDemo.steps.length)
                      addStep(step)
                      setActiveStep(activeDemo.steps.length)
                      setShowAddDialog(false)
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-foreground-muted hover:text-foreground hover:bg-background-hover rounded-sm transition-colors capitalize"
                  >
                    <Icon className="w-5 h-5" />
                    {type} Step
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
