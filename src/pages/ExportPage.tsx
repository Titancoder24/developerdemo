import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Download, FileCode, FolderOpen, Code } from 'lucide-react'
import { useProjectStore } from '@/stores/useProjectStore'
import { cn } from '@/lib/utils'
import type { ExportFormat } from '@/types'

export function ExportPage() {
  const { demoId } = useParams<{ demoId: string }>()
  const navigate = useNavigate()
  const { getAllDemos } = useProjectStore()
  const demo = getAllDemos().find(d => d.id === demoId)

  const [format, setFormat] = useState<ExportFormat>('html')
  const [brandColor, setBrandColor] = useState('#FF6C37')
  const [title, setTitle] = useState(demo?.name || '')
  const [description, setDescription] = useState(demo?.description || '')
  const [autoPlay, setAutoPlay] = useState(false)
  const [showStepCounter, setShowStepCounter] = useState(true)
  const [showPoweredBy, setShowPoweredBy] = useState(true)
  const [playbackSpeed, setPlaybackSpeed] = useState(1)
  const [exporting, setExporting] = useState(false)
  const [exported, setExported] = useState(false)

  if (!demo) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-foreground-muted">
        <p>No demo selected for export</p>
        <button onClick={() => navigate('/projects')} className="mt-2 text-accent hover:text-accent-hover text-sm">
          Browse demos
        </button>
      </div>
    )
  }

  const estimatedSize = (() => {
    let base = 150 // KB for runtime
    if (demo.steps.some(s => s.type === 'terminal')) base += 180
    if (demo.steps.some(s => s.type === 'code')) base += 300
    const screenshotSteps = demo.steps.filter(s => s.type === 'web')
    base += screenshotSteps.length * 200
    return base
  })()

  const handleExport = async () => {
    setExporting(true)

    // Generate the HTML export
    const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Inter', system-ui, sans-serif; background: #1C1C1C; color: #E8E8E8; min-height: 100vh; }
    .container { max-width: 900px; margin: 0 auto; padding: 24px; }
    .header { text-align: center; padding: 32px 0; border-bottom: 1px solid #2D2D2D; margin-bottom: 24px; }
    .header h1 { font-size: 24px; margin-bottom: 8px; }
    .header p { color: #8C8C8C; font-size: 14px; }
    .step { margin-bottom: 32px; }
    .step-header { display: flex; align-items: center; gap: 8px; margin-bottom: 12px; }
    .step-number { background: ${brandColor}; color: white; width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 600; }
    .step-title { font-size: 16px; font-weight: 500; }
    .step-content { background: #0D0D0D; border: 1px solid #2D2D2D; border-radius: 8px; padding: 16px; font-family: 'JetBrains Mono', monospace; font-size: 13px; overflow-x: auto; }
    .step-content pre { white-space: pre-wrap; line-height: 1.6; }
    .step-annotation { margin-top: 12px; background: #252525; border: 1px solid #2D2D2D; border-radius: 6px; padding: 12px 16px; font-size: 14px; color: #E8E8E8; line-height: 1.5; }
    .input { color: ${brandColor}; }
    .nav { display: flex; justify-content: center; gap: 8px; padding: 24px 0; }
    .nav button { width: 32px; height: 32px; border-radius: 50%; border: 1px solid #2D2D2D; background: #252525; color: #8C8C8C; cursor: pointer; font-size: 12px; }
    .nav button.active { background: ${brandColor}; color: white; border-color: ${brandColor}; }
    .footer { text-align: center; padding: 24px 0; border-top: 1px solid #2D2D2D; color: #5C5C5C; font-size: 12px; }
    .screenshot { width: 100%; border-radius: 8px; border: 1px solid #2D2D2D; }
    .code-file { margin-bottom: 2px; }
    .code-file-header { background: #252525; padding: 6px 12px; font-size: 12px; color: #8C8C8C; border-bottom: 1px solid #2D2D2D; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>${title}</h1>
      ${description ? `<p>${description}</p>` : ''}
    </div>
    ${demo.steps.map((step, i) => `
    <div class="step" id="step-${i}">
      <div class="step-header">
        ${showStepCounter ? `<div class="step-number">${i + 1}</div>` : ''}
        <div class="step-title">${step.title}</div>
      </div>
      <div class="step-content">
        ${step.type === 'terminal' ? `<pre>${(step.content as any).events.map((e: any) => e.type === 'input' ? `<span class="input">$ ${escapeHtml(e.data)}</span>` : escapeHtml(e.data)).join('')}</pre>` : ''}
        ${step.type === 'code' ? (step.content as any).files.map((f: any) => `<div class="code-file"><div class="code-file-header">${escapeHtml(f.path)}</div><pre>${escapeHtml(f.content)}</pre></div>`).join('') : ''}
        ${step.type === 'web' && (step.content as any).screenshotDataUri ? `<img src="${(step.content as any).screenshotDataUri}" alt="${step.title}" class="screenshot" />` : ''}
        ${step.type === 'text' ? `<pre>${escapeHtml((step.content as any).markdown)}</pre>` : ''}
      </div>
      ${step.annotation ? `<div class="step-annotation">${escapeHtml(step.annotation)}</div>` : ''}
    </div>`).join('\n')}
    <div class="nav">
      ${demo.steps.map((_, i) => `<button onclick="document.getElementById('step-${i}').scrollIntoView({behavior:'smooth'})" ${i === 0 ? 'class="active"' : ''}>${i + 1}</button>`).join('\n      ')}
    </div>
    ${showPoweredBy ? '<div class="footer">Powered by DevDemo</div>' : ''}
  </div>
</body>
</html>`

    // Download
    const blob = new Blob([htmlContent], { type: 'text/html' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${title.replace(/[^a-zA-Z0-9]/g, '-').toLowerCase()}.html`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    setExporting(false)
    setExported(true)
    setTimeout(() => setExported(false), 3000)
  }

  return (
    <div className="h-full flex">
      {/* Preview (60%) */}
      <div className="flex-[60] overflow-auto p-6 border-r border-border">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center gap-2 mb-4">
            <button onClick={() => navigate(-1)} className="p-1 text-foreground-muted hover:text-foreground">
              <ArrowLeft className="w-4 h-4" />
            </button>
            <h1 className="text-lg font-semibold text-foreground">Export Preview</h1>
          </div>

          {/* Preview of how it will look */}
          <div className="bg-background border border-border rounded-lg p-6">
            <div className="text-center mb-6 pb-4 border-b border-border">
              <h2 className="text-xl font-semibold text-foreground">{title}</h2>
              {description && <p className="text-sm text-foreground-muted mt-1">{description}</p>}
            </div>
            {demo.steps.slice(0, 3).map((step, i) => (
              <div key={i} className="mb-4">
                <div className="flex items-center gap-2 mb-2">
                  {showStepCounter && (
                    <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold text-white" style={{ backgroundColor: brandColor }}>
                      {i + 1}
                    </div>
                  )}
                  <span className="text-sm font-medium text-foreground">{step.title}</span>
                </div>
                <div className="bg-terminal-bg rounded-md p-3 text-xs font-mono text-terminal-fg">
                  <span className="text-foreground-subtle">[step content preview]</span>
                </div>
              </div>
            ))}
            {demo.steps.length > 3 && (
              <p className="text-xs text-foreground-subtle text-center">...and {demo.steps.length - 3} more steps</p>
            )}
          </div>
        </div>
      </div>

      {/* Configuration (40%) */}
      <div className="flex-[40] overflow-auto p-6 bg-background-elevated">
        <h2 className="text-lg font-semibold text-foreground mb-6">Export Configuration</h2>

        {/* Format */}
        <div className="mb-6">
          <label className="text-sm font-medium text-foreground block mb-2">Format</label>
          <div className="space-y-2">
            {[
              { value: 'html' as const, icon: FileCode, label: 'Self-Contained HTML', desc: 'Single file, everything inlined' },
              { value: 'bundle' as const, icon: FolderOpen, label: 'Static Asset Bundle', desc: 'Folder with index.html + assets' },
              { value: 'widget' as const, icon: Code, label: 'Embeddable Widget', desc: 'JS snippet for embedding' },
            ].map(opt => (
              <button
                key={opt.value}
                onClick={() => setFormat(opt.value)}
                className={cn(
                  'w-full flex items-center gap-3 px-3 py-2.5 rounded-sm border text-left transition-colors',
                  format === opt.value ? 'border-accent bg-accent-muted' : 'border-border hover:border-border-hover'
                )}
              >
                <opt.icon className={cn('w-5 h-5', format === opt.value ? 'text-accent' : 'text-foreground-subtle')} />
                <div>
                  <span className="text-sm text-foreground block">{opt.label}</span>
                  <span className="text-xs text-foreground-muted">{opt.desc}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Appearance */}
        <div className="mb-6">
          <label className="text-sm font-medium text-foreground block mb-2">Appearance</label>
          <div className="space-y-3">
            <div>
              <label className="text-xs text-foreground-muted block mb-1">Brand Color</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={brandColor}
                  onChange={e => setBrandColor(e.target.value)}
                  className="w-8 h-8 rounded-sm border border-border cursor-pointer"
                />
                <input
                  type="text"
                  value={brandColor}
                  onChange={e => setBrandColor(e.target.value)}
                  className="flex-1 bg-background-input border border-border rounded-sm px-2 py-1 text-xs text-foreground font-mono focus:outline-none focus:border-border-focus"
                />
              </div>
            </div>
            <div>
              <label className="text-xs text-foreground-muted block mb-1">Title</label>
              <input
                value={title}
                onChange={e => setTitle(e.target.value)}
                className="w-full bg-background-input border border-border rounded-sm px-2 py-1.5 text-sm text-foreground focus:outline-none focus:border-border-focus"
              />
            </div>
            <div>
              <label className="text-xs text-foreground-muted block mb-1">Description</label>
              <textarea
                value={description}
                onChange={e => setDescription(e.target.value)}
                rows={2}
                className="w-full bg-background-input border border-border rounded-sm px-2 py-1.5 text-sm text-foreground resize-none focus:outline-none focus:border-border-focus"
              />
            </div>
            <div className="flex items-center justify-between">
              <label className="text-xs text-foreground-muted">"Powered by DevDemo" badge</label>
              <button
                onClick={() => setShowPoweredBy(!showPoweredBy)}
                className={cn('w-8 h-5 rounded-full transition-colors', showPoweredBy ? 'bg-accent' : 'bg-border')}
              >
                <div className={cn('w-3.5 h-3.5 rounded-full bg-white transition-transform mx-0.5', showPoweredBy && 'translate-x-3')} />
              </button>
            </div>
          </div>
        </div>

        {/* Behavior */}
        <div className="mb-6">
          <label className="text-sm font-medium text-foreground block mb-2">Behavior</label>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs text-foreground-muted">Auto-play</label>
              <button
                onClick={() => setAutoPlay(!autoPlay)}
                className={cn('w-8 h-5 rounded-full transition-colors', autoPlay ? 'bg-accent' : 'bg-border')}
              >
                <div className={cn('w-3.5 h-3.5 rounded-full bg-white transition-transform mx-0.5', autoPlay && 'translate-x-3')} />
              </button>
            </div>
            <div>
              <label className="text-xs text-foreground-muted block mb-1">Playback Speed: {playbackSpeed}x</label>
              <input
                type="range"
                min="0.5"
                max="2"
                step="0.5"
                value={playbackSpeed}
                onChange={e => setPlaybackSpeed(Number(e.target.value))}
                className="w-full accent-accent"
              />
            </div>
            <div className="flex items-center justify-between">
              <label className="text-xs text-foreground-muted">Show step counter</label>
              <button
                onClick={() => setShowStepCounter(!showStepCounter)}
                className={cn('w-8 h-5 rounded-full transition-colors', showStepCounter ? 'bg-accent' : 'bg-border')}
              >
                <div className={cn('w-3.5 h-3.5 rounded-full bg-white transition-transform mx-0.5', showStepCounter && 'translate-x-3')} />
              </button>
            </div>
          </div>
        </div>

        {/* Size estimate */}
        <div className="mb-6 bg-background border border-border rounded-md p-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-foreground-muted">Estimated size</span>
            <span className="text-foreground font-mono">{estimatedSize < 1000 ? `~${estimatedSize}KB` : `~${(estimatedSize / 1000).toFixed(1)}MB`}</span>
          </div>
          <div className="h-1.5 bg-border rounded-full mt-2 overflow-hidden">
            <div
              className={cn('h-full rounded-full transition-all', estimatedSize < 500 ? 'bg-success' : estimatedSize < 2000 ? 'bg-warning' : 'bg-danger')}
              style={{ width: `${Math.min((estimatedSize / 2000) * 100, 100)}%` }}
            />
          </div>
        </div>

        {/* Export button */}
        <button
          onClick={handleExport}
          disabled={exporting}
          className={cn(
            'w-full flex items-center justify-center gap-2 px-4 py-3 rounded-sm text-sm font-medium transition-colors',
            exported ? 'bg-success text-white' : 'bg-accent hover:bg-accent-hover text-white',
            exporting && 'opacity-50 cursor-not-allowed'
          )}
        >
          <Download className="w-4 h-4" />
          {exporting ? 'Exporting...' : exported ? 'Exported!' : 'Export Demo'}
        </button>
      </div>
    </div>
  )
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}
