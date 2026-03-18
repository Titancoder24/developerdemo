import { useState, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Globe, Upload, Camera, Flag, MousePointer } from 'lucide-react'
import { useRecordingStore } from '@/stores/useRecordingStore'
import { useProjectStore } from '@/stores/useProjectStore'
import { generateId, cn } from '@/lib/utils'
import type { Demo, Step, WebStepContent, Hotspot } from '@/types'

interface CapturedWebStep {
  id: string
  title: string
  screenshotDataUri: string
  hotspots: Hotspot[]
  url: string
}

export function WebRecorderPage() {
  const navigate = useNavigate()
  const { projects, addDemo } = useProjectStore()
  const { reset } = useRecordingStore()

  const [url, setUrl] = useState('')
  const [mode, setMode] = useState<'iframe' | 'screenshot'>('screenshot')
  const [steps, setSteps] = useState<CapturedWebStep[]>([])
  const [currentScreenshot, setCurrentScreenshot] = useState<string | null>(null)
  const [isDrawing, setIsDrawing] = useState(false)
  const [drawStart, setDrawStart] = useState<{ x: number; y: number } | null>(null)
  const [currentHotspots, setCurrentHotspots] = useState<Hotspot[]>([])
  const canvasRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleImageUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      setCurrentScreenshot(ev.target?.result as string)
      setCurrentHotspots([])
    }
    reader.readAsDataURL(file)
  }, [])

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!currentScreenshot) return
    const rect = canvasRef.current?.getBoundingClientRect()
    if (!rect) return
    setIsDrawing(true)
    setDrawStart({ x: e.clientX - rect.left, y: e.clientY - rect.top })
  }

  const handleMouseUp = (e: React.MouseEvent) => {
    if (!isDrawing || !drawStart) return
    const rect = canvasRef.current?.getBoundingClientRect()
    if (!rect) return
    const endX = e.clientX - rect.left
    const endY = e.clientY - rect.top
    const hotspot: Hotspot = {
      x: Math.min(drawStart.x, endX),
      y: Math.min(drawStart.y, endY),
      width: Math.abs(endX - drawStart.x),
      height: Math.abs(endY - drawStart.y),
      action: 'click',
    }
    if (hotspot.width > 10 && hotspot.height > 10) {
      setCurrentHotspots(prev => [...prev, hotspot])
    }
    setIsDrawing(false)
    setDrawStart(null)
  }

  const captureStep = () => {
    if (!currentScreenshot) return
    const step: CapturedWebStep = {
      id: generateId(),
      title: `Step ${steps.length + 1}`,
      screenshotDataUri: currentScreenshot,
      hotspots: currentHotspots,
      url: url || 'screenshot-upload',
    }
    setSteps(prev => [...prev, step])
    setCurrentScreenshot(null)
    setCurrentHotspots([])
  }

  const handleFinish = () => {
    const projectId = projects[0]?.id || 'proj-1'
    const demoSteps: Step[] = steps.map((s, i) => {
      const content: WebStepContent = {
        screenshotPath: '',
        screenshotDataUri: s.screenshotDataUri,
        hotspots: s.hotspots,
        url: s.url,
        viewport: { width: 1280, height: 720 },
      }
      return {
        id: s.id,
        index: i,
        title: s.title,
        type: 'web' as const,
        annotation: '',
        content,
        timing: { delayBefore: 0, duration: 0, typingSpeed: 50, autoAdvance: false },
        appearance: { calloutPosition: 'bottom' as const, calloutStyle: 'card' as const, backgroundDim: false },
        interactive: false,
      }
    })

    const demo: Demo = {
      id: generateId(),
      projectId,
      name: 'Web UI Capture',
      description: 'Captured web UI flow',
      captureType: 'web',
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
      <div className="flex items-center gap-3 px-4 py-2 border-b border-border bg-background-elevated shrink-0">
        <button onClick={() => navigate('/recorder')} className="p-1 text-foreground-muted hover:text-foreground">
          <ArrowLeft className="w-4 h-4" />
        </button>
        <span className="text-sm font-medium text-foreground">Web UI Capture</span>
        <div className="flex-1" />
        <div className="flex border border-border rounded-sm">
          <button
            onClick={() => setMode('iframe')}
            className={cn('px-2 py-1 text-xs transition-colors', mode === 'iframe' ? 'bg-background-active text-foreground' : 'text-foreground-muted')}
          >
            <Globe className="w-3 h-3 inline mr-1" />iFrame
          </button>
          <button
            onClick={() => setMode('screenshot')}
            className={cn('px-2 py-1 text-xs transition-colors', mode === 'screenshot' ? 'bg-background-active text-foreground' : 'text-foreground-muted')}
          >
            <Upload className="w-3 h-3 inline mr-1" />Screenshot
          </button>
        </div>
      </div>

      {/* URL Bar */}
      <div className="flex items-center gap-2 px-4 py-2 border-b border-border bg-background-elevated shrink-0">
        <Globe className="w-4 h-4 text-foreground-subtle" />
        <input
          type="url"
          placeholder="Enter URL or upload screenshots..."
          value={url}
          onChange={e => setUrl(e.target.value)}
          className="flex-1 bg-background-input border border-border rounded-sm px-3 py-1.5 text-sm text-foreground placeholder:text-foreground-subtle focus:outline-none focus:border-border-focus"
        />
      </div>

      {/* Main Area */}
      <div className="flex-1 overflow-auto p-4">
        {mode === 'screenshot' ? (
          <div className="max-w-4xl mx-auto">
            {!currentScreenshot ? (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-border rounded-lg p-16 text-center cursor-pointer hover:border-accent hover:bg-accent-muted transition-colors"
              >
                <Upload className="w-12 h-12 mx-auto mb-4 text-foreground-subtle" />
                <p className="text-foreground-muted mb-1">Drop a screenshot here or click to upload</p>
                <p className="text-xs text-foreground-subtle">PNG, JPG, or WebP</p>
                <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
              </div>
            ) : (
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <MousePointer className="w-4 h-4 text-accent" />
                  <span className="text-sm text-foreground-muted">Draw hotspot regions on the screenshot</span>
                  <div className="flex-1" />
                  <span className="text-xs text-foreground-subtle">{currentHotspots.length} hotspot(s)</span>
                </div>
                <div
                  ref={canvasRef}
                  className="relative border border-border rounded-md overflow-hidden cursor-crosshair"
                  onMouseDown={handleMouseDown}
                  onMouseUp={handleMouseUp}
                >
                  <img src={currentScreenshot} alt="Screenshot" className="w-full" />
                  {currentHotspots.map((h, i) => (
                    <div
                      key={i}
                      className="absolute border-2 border-accent bg-accent/10 rounded-sm"
                      style={{ left: h.x, top: h.y, width: h.width, height: h.height }}
                    >
                      <span className="absolute -top-5 left-0 text-xs bg-accent text-white px-1 rounded-sm">
                        {i + 1}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="flex items-center gap-2 mt-3">
                  <button
                    onClick={captureStep}
                    className="flex items-center gap-2 px-3 py-1.5 bg-accent hover:bg-accent-hover text-white rounded-sm text-sm transition-colors"
                  >
                    <Camera className="w-4 h-4" />
                    Save as Step
                  </button>
                  <button
                    onClick={() => { setCurrentScreenshot(null); setCurrentHotspots([]) }}
                    className="px-3 py-1.5 text-sm text-foreground-muted hover:text-foreground transition-colors"
                  >
                    Discard
                  </button>
                </div>
              </div>
            )}

            {/* Captured steps list */}
            {steps.length > 0 && (
              <div className="mt-6">
                <h3 className="text-sm font-medium text-foreground mb-3">Captured Steps ({steps.length})</h3>
                <div className="grid grid-cols-3 gap-3">
                  {steps.map((step, i) => (
                    <div key={step.id} className="bg-background-elevated border border-border rounded-sm overflow-hidden">
                      <img src={step.screenshotDataUri} alt={step.title} className="w-full h-24 object-cover" />
                      <div className="p-2">
                        <span className="text-xs text-foreground-muted">Step {i + 1}</span>
                        <p className="text-xs text-foreground-subtle">{step.hotspots.length} hotspot(s)</p>
                      </div>
                    </div>
                  ))}
                </div>
                <button
                  onClick={handleFinish}
                  className="mt-4 flex items-center gap-2 px-4 py-2 bg-success hover:bg-success/90 text-white rounded-sm text-sm transition-colors"
                >
                  <Flag className="w-4 h-4" />
                  Finish Recording ({steps.length} steps)
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="h-full flex flex-col">
            {url ? (
              <iframe
                src={url}
                className="flex-1 w-full border border-border rounded-md"
                sandbox="allow-scripts allow-same-origin"
                title="Web capture"
              />
            ) : (
              <div className="flex-1 flex items-center justify-center text-foreground-muted">
                Enter a URL above to begin capturing
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
