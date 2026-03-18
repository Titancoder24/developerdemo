import { useNavigate } from 'react-router-dom'
import { Terminal, Code, Globe } from 'lucide-react'

const modes = [
  {
    to: '/recorder/terminal',
    icon: Terminal,
    title: 'Terminal Session',
    description: 'Record a terminal session with full input/output capture. Supports any shell — bash, zsh, PowerShell, fish.',
  },
  {
    to: '/recorder/code',
    icon: Code,
    title: 'Code Walkthrough',
    description: 'Step through code changes with annotations. Load files from your filesystem or paste code directly.',
  },
  {
    to: '/recorder/web',
    icon: Globe,
    title: 'Web UI Flow',
    description: 'Capture clicks and interactions on any web-based tool. Works with localhost, staging, or production URLs.',
  },
]

export function RecorderPage() {
  const navigate = useNavigate()

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-xl font-semibold text-foreground mb-2">Start Recording</h1>
      <p className="text-foreground-muted mb-8">Choose a capture mode to begin creating your interactive demo.</p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {modes.map(mode => (
          <button
            key={mode.to}
            onClick={() => navigate(mode.to)}
            className="bg-background-elevated border border-border rounded-md p-6 hover:border-accent hover:bg-accent-muted text-left transition-all group"
          >
            <mode.icon className="w-10 h-10 text-foreground-muted group-hover:text-accent mb-4 transition-colors" />
            <h2 className="text-base font-semibold text-foreground mb-2">{mode.title}</h2>
            <p className="text-sm text-foreground-muted leading-relaxed">{mode.description}</p>
          </button>
        ))}
      </div>
    </div>
  )
}
