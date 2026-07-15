import { Routes, Route } from 'react-router-dom'
import Sidebar from '../components/Sidebar.jsx'
import OverviewTab from '../components/tabs/OverviewTab.jsx'
import DocumentationTab from '../components/tabs/DocumentationTab.jsx'
import ChatTab from '../components/tabs/ChatTab.jsx'
import AnalysisTab from '../components/tabs/AnalysisTab.jsx'
import FlowchartTab from '../components/tabs/FlowchartTab.jsx'
import DownloadsTab from '../components/tabs/DownloadsTab.jsx'
import SettingsTab from '../components/tabs/SettingsTab.jsx'

export default function Dashboard() {
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 p-6 md:p-10 max-w-6xl mx-auto w-full">
        <Routes>
          <Route index element={<OverviewTab />} />
          <Route path="documentation" element={<DocumentationTab />} />
          <Route path="chat" element={<ChatTab />} />
          <Route path="analysis" element={<AnalysisTab />} />
          <Route path="flowchart" element={<FlowchartTab />} />
          <Route path="downloads" element={<DownloadsTab />} />
          <Route path="settings" element={<SettingsTab />} />
        </Routes>
      </main>
    </div>
  )
}
