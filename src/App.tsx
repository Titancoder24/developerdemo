import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Shell } from '@/components/layout/Shell'
import { HomePage } from '@/pages/HomePage'
import { ProjectsPage } from '@/pages/ProjectsPage'
import { ProjectDetailPage } from '@/pages/ProjectDetailPage'
import { RecorderPage } from '@/pages/RecorderPage'
import { TerminalRecorderPage } from '@/pages/TerminalRecorderPage'
import { CodeRecorderPage } from '@/pages/CodeRecorderPage'
import { WebRecorderPage } from '@/pages/WebRecorderPage'
import { EditorPage } from '@/pages/EditorPage'
import { EditorIndexPage } from '@/pages/EditorIndexPage'
import { PreviewPage } from '@/pages/PreviewPage'
import { ExportPage } from '@/pages/ExportPage'
import { ExportIndexPage } from '@/pages/ExportIndexPage'
import { SettingsPage } from '@/pages/SettingsPage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Shell />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/projects/:id" element={<ProjectDetailPage />} />
          <Route path="/recorder" element={<RecorderPage />} />
          <Route path="/recorder/terminal" element={<TerminalRecorderPage />} />
          <Route path="/recorder/code" element={<CodeRecorderPage />} />
          <Route path="/recorder/web" element={<WebRecorderPage />} />
          <Route path="/editor" element={<EditorIndexPage />} />
          <Route path="/editor/:demoId" element={<EditorPage />} />
          <Route path="/preview/:demoId" element={<PreviewPage />} />
          <Route path="/export" element={<ExportIndexPage />} />
          <Route path="/export/:demoId" element={<ExportPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
