import { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Plus, Camera, FileCode, ChevronDown, ChevronRight, X } from 'lucide-react'
import { useRecordingStore } from '@/stores/useRecordingStore'
import { useProjectStore } from '@/stores/useProjectStore'
import { generateId, cn } from '@/lib/utils'
import type { Demo, Step, CodeStepContent } from '@/types'

interface FileTab {
  path: string
  language: string
  content: string
}

interface CapturedStep {
  id: string
  title: string
  files: FileTab[]
  annotation: string
  timestamp: Date
}

function detectLanguage(path: string): string {
  const ext = path.split('.').pop()?.toLowerCase() || ''
  const map: Record<string, string> = {
    ts: 'typescript', tsx: 'typescript', js: 'javascript', jsx: 'javascript',
    py: 'python', rs: 'rust', go: 'go', java: 'java', rb: 'ruby',
    yml: 'yaml', yaml: 'yaml', json: 'json', md: 'markdown',
    css: 'css', html: 'html', sh: 'bash', sql: 'sql',
  }
  return map[ext] || 'plaintext'
}

export function CodeRecorderPage() {
  const navigate = useNavigate()
  const { projects, addDemo } = useProjectStore()
  const { reset } = useRecordingStore()

  const [tabs, setTabs] = useState<FileTab[]>([
    { path: 'main.ts', language: 'typescript', content: '// Start writing code here\n' },
  ])
  const [activeTab, setActiveTab] = useState(0)
  const [steps, setSteps] = useState<CapturedStep[]>([])
  const [expandedStep, setExpandedStep] = useState<string | null>(null)
  const [showNewFile, setShowNewFile] = useState(false)
  const [newFileName, setNewFileName] = useState('')

  const captureStep = useCallback(() => {
    const step: CapturedStep = {
      id: generateId(),
      title: `Step ${steps.length + 1}`,
      files: tabs.map(t => ({ ...t })),
      annotation: '',
      timestamp: new Date(),
    }
    setSteps(prev => [...prev, step])
  }, [tabs, steps.length])

  const addFile = () => {
    if (!newFileName.trim()) return
    const lang = detectLanguage(newFileName)
    setTabs(prev => [...prev, { path: newFileName.trim(), language: lang, content: '' }])
    setActiveTab(tabs.length)
    setNewFileName('')
    setShowNewFile(false)
  }

  const closeTab = (index: number) => {
    if (tabs.length <= 1) return
    setTabs(prev => prev.filter((_, i) => i !== index))
    if (activeTab >= index && activeTab > 0) setActiveTab(activeTab - 1)
  }

  const handleFinish = () => {
    const projectId = projects[0]?.id || 'proj-1'
    const demoSteps: Step[] = steps.map((s, i) => {
      const content: CodeStepContent = {
        files: s.files.map(f => ({ path: f.path, content: f.content, language: f.language })),
        language: s.files[0]?.language || 'plaintext',
      }
      return {
        id: s.id,
        index: i,
        title: s.title,
        type: 'code' as const,
        annotation: s.annotation,
        content,
        timing: { delayBefore: 0, duration: 0, typingSpeed: 50, autoAdvance: false },
        appearance: { calloutPosition: 'right' as const, calloutStyle: 'card' as const, backgroundDim: false },
        interactive: false,
      }
    })

    const demo: Demo = {
      id: generateId(),
      projectId,
      name: 'Code Walkthrough',
      description: 'Recorded code walkthrough',
      captureType: 'code',
      steps: demoSteps,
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
        <button onClick={() => navigate('/recorder')} className="p-1 text-foreground-muted hover:text-foreground">
          <ArrowLeft className="w-4 h-4" />
        </button>
        <span className="text-sm font-medium text-foreground">Code Walkthrough Recorder</span>
        <div className="flex-1" />
        <button
          onClick={captureStep}
          className="flex items-center gap-2 px-3 py-1.5 bg-accent hover:bg-accent-hover text-white rounded-sm text-sm transition-colors"
        >
          <Camera className="w-4 h-4" />
          Capture Step
        </button>
        {steps.length > 0 && (
          <button
            onClick={handleFinish}
            className="flex items-center gap-2 px-3 py-1.5 bg-success hover:bg-success/90 text-white rounded-sm text-sm transition-colors"
          >
            Finish ({steps.length} steps)
          </button>
        )}
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Editor Zone (65%) */}
        <div className="flex-[65] flex flex-col border-r border-border min-w-0">
          {/* File tabs */}
          <div className="flex items-center bg-background-elevated border-b border-border shrink-0 overflow-x-auto">
            {tabs.map((tab, i) => (
              <div
                key={i}
                className={cn(
                  'flex items-center gap-2 px-3 py-1.5 text-sm border-r border-border cursor-pointer transition-colors',
                  i === activeTab ? 'bg-editor-bg text-foreground' : 'text-foreground-muted hover:text-foreground hover:bg-background-hover'
                )}
                onClick={() => setActiveTab(i)}
              >
                <FileCode className="w-3.5 h-3.5" />
                <span>{tab.path}</span>
                {tabs.length > 1 && (
                  <button
                    onClick={e => { e.stopPropagation(); closeTab(i) }}
                    className="ml-1 text-foreground-subtle hover:text-foreground"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>
            ))}
            <button
              onClick={() => setShowNewFile(true)}
              className="px-2 py-1.5 text-foreground-subtle hover:text-foreground transition-colors"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          {/* New file input */}
          {showNewFile && (
            <div className="flex items-center gap-2 px-3 py-1.5 border-b border-border bg-background-elevated">
              <input
                type="text"
                placeholder="filename.ts"
                value={newFileName}
                onChange={e => setNewFileName(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') addFile(); if (e.key === 'Escape') setShowNewFile(false) }}
                autoFocus
                className="flex-1 bg-background-input border border-border rounded-sm px-2 py-0.5 text-xs text-foreground focus:outline-none focus:border-border-focus"
              />
              <button onClick={addFile} className="text-xs text-accent hover:text-accent-hover">Add</button>
              <button onClick={() => setShowNewFile(false)} className="text-xs text-foreground-muted">Cancel</button>
            </div>
          )}

          {/* Editor */}
          <div className="flex-1 overflow-auto">
            <textarea
              value={tabs[activeTab]?.content || ''}
              onChange={e => {
                const newTabs = [...tabs]
                newTabs[activeTab] = { ...newTabs[activeTab], content: e.target.value }
                setTabs(newTabs)
              }}
              className="w-full h-full p-4 bg-editor-bg text-foreground font-mono text-sm resize-none outline-none"
              style={{ tabSize: 2 }}
              spellCheck={false}
            />
          </div>
        </div>

        {/* Step Manager (35%) */}
        <div className="flex-[35] flex flex-col bg-background-elevated min-w-0">
          <div className="px-4 py-3 border-b border-border">
            <h3 className="text-sm font-medium text-foreground">Steps ({steps.length})</h3>
          </div>
          <div className="flex-1 overflow-auto p-2">
            {steps.length === 0 ? (
              <div className="text-center py-8 text-foreground-subtle text-sm">
                <Camera className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p>No steps captured yet</p>
                <p className="text-xs mt-1">Make changes and click "Capture Step"</p>
              </div>
            ) : (
              <div className="space-y-2">
                {steps.map((step, i) => (
                  <div key={step.id} className="bg-background border border-border rounded-sm">
                    <div
                      className="flex items-center gap-2 px-3 py-2 cursor-pointer hover:bg-background-hover transition-colors"
                      onClick={() => setExpandedStep(expandedStep === step.id ? null : step.id)}
                    >
                      {expandedStep === step.id ? <ChevronDown className="w-4 h-4 text-foreground-subtle" /> : <ChevronRight className="w-4 h-4 text-foreground-subtle" />}
                      <span className="text-xs font-mono text-foreground-subtle">#{i + 1}</span>
                      <input
                        type="text"
                        value={step.title}
                        onClick={e => e.stopPropagation()}
                        onChange={e => {
                          const newSteps = [...steps]
                          newSteps[i] = { ...newSteps[i], title: e.target.value }
                          setSteps(newSteps)
                        }}
                        className="flex-1 bg-transparent text-sm text-foreground outline-none"
                      />
                    </div>
                    {expandedStep === step.id && (
                      <div className="px-3 pb-3 border-t border-border">
                        <div className="text-xs text-foreground-subtle mt-2 mb-2">
                          {step.files.length} file(s): {step.files.map(f => f.path).join(', ')}
                        </div>
                        <textarea
                          placeholder="Add annotation (markdown)..."
                          value={step.annotation}
                          onChange={e => {
                            const newSteps = [...steps]
                            newSteps[i] = { ...newSteps[i], annotation: e.target.value }
                            setSteps(newSteps)
                          }}
                          className="w-full h-16 p-2 bg-background-input border border-border rounded-sm text-xs text-foreground resize-none outline-none focus:border-border-focus"
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
