import { useState } from 'react'
import { useUIStore } from '@/stores/useUIStore'
import { cn } from '@/lib/utils'
import type { Theme } from '@/types'

export function SettingsPage() {
  const { theme, setTheme, editorFontSize, terminalFontSize, setEditorFontSize, setTerminalFontSize } = useUIStore()
  const [defaultShell, setDefaultShell] = useState('bash')
  const [autoSaveInterval, setAutoSaveInterval] = useState(30)
  const [defaultExportFormat, setDefaultExportFormat] = useState('html')
  const [defaultBrandColor, setDefaultBrandColor] = useState('#FF6C37')
  const [showClearConfirm, setShowClearConfirm] = useState(false)

  const shortcuts = [
    { action: 'New Demo', keys: 'Ctrl+N' },
    { action: 'Save', keys: 'Ctrl+S' },
    { action: 'Export', keys: 'Ctrl+Shift+S' },
    { action: 'Undo', keys: 'Ctrl+Z' },
    { action: 'Redo', keys: 'Ctrl+Shift+Z' },
    { action: 'Toggle Sidebar', keys: 'Ctrl+B' },
    { action: 'Mark Step', keys: 'Ctrl+M' },
    { action: 'Start/Stop Recording', keys: 'Ctrl+R' },
    { action: 'Play/Pause', keys: 'Space' },
    { action: 'Previous Step', keys: 'Left Arrow' },
    { action: 'Next Step', keys: 'Right Arrow' },
    { action: 'Settings', keys: 'Ctrl+,' },
  ]

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <h1 className="text-xl font-semibold text-foreground mb-6">Settings</h1>

      <div className="space-y-6">
        {/* General */}
        <div className="bg-background-elevated border border-border rounded-md p-4">
          <h2 className="text-sm font-semibold text-foreground mb-4">General</h2>
          <div className="space-y-4">
            <div>
              <label className="text-xs text-foreground-muted block mb-1">Default Shell</label>
              <select
                value={defaultShell}
                onChange={e => setDefaultShell(e.target.value)}
                className="w-full bg-background-input border border-border rounded-sm px-2 py-1.5 text-sm text-foreground focus:outline-none focus:border-border-focus"
              >
                <option value="bash">bash</option>
                <option value="zsh">zsh</option>
                <option value="powershell">PowerShell</option>
                <option value="fish">fish</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-foreground-muted block mb-1">Auto-save Interval (seconds)</label>
              <input
                type="number"
                value={autoSaveInterval}
                onChange={e => setAutoSaveInterval(Number(e.target.value))}
                min={5}
                max={300}
                className="w-full bg-background-input border border-border rounded-sm px-2 py-1.5 text-sm text-foreground focus:outline-none focus:border-border-focus"
              />
            </div>
          </div>
        </div>

        {/* Appearance */}
        <div className="bg-background-elevated border border-border rounded-md p-4">
          <h2 className="text-sm font-semibold text-foreground mb-4">Appearance</h2>
          <div className="space-y-4">
            <div>
              <label className="text-xs text-foreground-muted block mb-2">Theme</label>
              <div className="flex gap-2">
                {(['dark', 'light', 'system'] as Theme[]).map(t => (
                  <button
                    key={t}
                    onClick={() => setTheme(t === 'system' ? 'dark' : t)}
                    className={cn(
                      'px-3 py-1.5 text-sm rounded-sm capitalize transition-colors',
                      theme === t || (t === 'system' && theme === 'dark')
                        ? 'bg-accent text-white'
                        : 'bg-background-input border border-border text-foreground-muted hover:text-foreground'
                    )}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-xs text-foreground-muted block mb-1">Editor Font Size: {editorFontSize}px</label>
              <input
                type="range"
                min="10"
                max="24"
                value={editorFontSize}
                onChange={e => setEditorFontSize(Number(e.target.value))}
                className="w-full accent-accent"
              />
            </div>
            <div>
              <label className="text-xs text-foreground-muted block mb-1">Terminal Font Size: {terminalFontSize}px</label>
              <input
                type="range"
                min="10"
                max="24"
                value={terminalFontSize}
                onChange={e => setTerminalFontSize(Number(e.target.value))}
                className="w-full accent-accent"
              />
            </div>
          </div>
        </div>

        {/* Keyboard Shortcuts */}
        <div className="bg-background-elevated border border-border rounded-md p-4">
          <h2 className="text-sm font-semibold text-foreground mb-4">Keyboard Shortcuts</h2>
          <div className="border border-border rounded-sm overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-background border-b border-border">
                  <th className="text-left text-xs font-medium text-foreground-muted uppercase px-3 py-1.5">Action</th>
                  <th className="text-right text-xs font-medium text-foreground-muted uppercase px-3 py-1.5">Shortcut</th>
                </tr>
              </thead>
              <tbody>
                {shortcuts.map((s, i) => (
                  <tr key={i} className="border-b border-border last:border-0">
                    <td className="px-3 py-1.5 text-foreground">{s.action}</td>
                    <td className="px-3 py-1.5 text-right">
                      <kbd className="px-1.5 py-0.5 bg-background border border-border rounded text-xs font-mono text-foreground-muted">
                        {s.keys}
                      </kbd>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Export Defaults */}
        <div className="bg-background-elevated border border-border rounded-md p-4">
          <h2 className="text-sm font-semibold text-foreground mb-4">Export Defaults</h2>
          <div className="space-y-4">
            <div>
              <label className="text-xs text-foreground-muted block mb-1">Default Export Format</label>
              <select
                value={defaultExportFormat}
                onChange={e => setDefaultExportFormat(e.target.value)}
                className="w-full bg-background-input border border-border rounded-sm px-2 py-1.5 text-sm text-foreground focus:outline-none focus:border-border-focus"
              >
                <option value="html">Self-Contained HTML</option>
                <option value="bundle">Static Asset Bundle</option>
                <option value="widget">Embeddable Widget</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-foreground-muted block mb-1">Default Brand Color</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={defaultBrandColor}
                  onChange={e => setDefaultBrandColor(e.target.value)}
                  className="w-8 h-8 rounded-sm border border-border cursor-pointer"
                />
                <input
                  type="text"
                  value={defaultBrandColor}
                  onChange={e => setDefaultBrandColor(e.target.value)}
                  className="flex-1 bg-background-input border border-border rounded-sm px-2 py-1 text-xs text-foreground font-mono focus:outline-none focus:border-border-focus"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Data */}
        <div className="bg-background-elevated border border-border rounded-md p-4">
          <h2 className="text-sm font-semibold text-foreground mb-4">Data</h2>
          <div className="flex flex-wrap gap-2">
            <button className="px-3 py-1.5 bg-background border border-border rounded-sm text-sm text-foreground hover:bg-background-hover transition-colors">
              Export All Projects
            </button>
            <button className="px-3 py-1.5 bg-background border border-border rounded-sm text-sm text-foreground hover:bg-background-hover transition-colors">
              Import Projects
            </button>
            <button
              onClick={() => setShowClearConfirm(true)}
              className="px-3 py-1.5 bg-danger/10 border border-danger/30 rounded-sm text-sm text-danger hover:bg-danger/20 transition-colors"
            >
              Clear All Data
            </button>
          </div>
        </div>
      </div>

      {/* Clear data confirmation */}
      {showClearConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setShowClearConfirm(false)}>
          <div className="bg-background-elevated border border-border rounded-lg p-6 w-96 shadow-lg" onClick={e => e.stopPropagation()}>
            <h2 className="text-lg font-semibold text-foreground mb-2">Clear All Data</h2>
            <p className="text-sm text-foreground-muted mb-4">
              This will permanently delete all projects, demos, and settings. This action cannot be undone.
            </p>
            <div className="flex justify-end gap-2">
              <button onClick={() => setShowClearConfirm(false)} className="px-3 py-1.5 text-sm text-foreground-muted hover:text-foreground transition-colors">
                Cancel
              </button>
              <button
                onClick={() => { setShowClearConfirm(false) }}
                className="px-3 py-1.5 bg-danger hover:bg-danger/90 text-white text-sm rounded-sm transition-colors"
              >
                Clear Everything
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
