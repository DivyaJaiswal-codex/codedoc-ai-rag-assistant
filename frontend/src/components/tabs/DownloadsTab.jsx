import { useState } from 'react'
import { HiArrowDownTray, HiDocumentText } from 'react-icons/hi2'
import { FaFilePdf, FaFileWord, FaMarkdown } from 'react-icons/fa'
import PageHeader from '../PageHeader.jsx'
import EmptyState from '../EmptyState.jsx'
import GlassCard from '../GlassCard.jsx'
import { useApp } from '../../context/AppContext.jsx'
import { api } from '../../api/axiosClient.js'

const FORMATS = [
  { key: 'pdf', label: 'PDF Document', icon: FaFilePdf, color: 'text-red-400' },
  { key: 'docx', label: 'Word Document', icon: FaFileWord, color: 'text-blue-400' },
  { key: 'md', label: 'Markdown File', icon: FaMarkdown, color: 'text-slate-300' },
]

export default function DownloadsTab() {
  const { sessionId } = useApp()
  const [downloading, setDownloading] = useState(null)
  const [error, setError] = useState(null)

  const download = async (fmt) => {
    setDownloading(fmt)
    setError(null)
    try {
      const res = await api.download(sessionId, fmt)
      const blob = new Blob([res.data])
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `codedoc_documentation.${fmt}`
      document.body.appendChild(a)
      a.click()
      a.remove()
      window.URL.revokeObjectURL(url)
    } catch (e) {
      setError(e.message)
    } finally {
      setDownloading(null)
    }
  }

  if (!sessionId) {
    return (
      <div>
        <PageHeader title="Downloads" subtitle="Export your generated documentation." />
        <EmptyState message="Upload a file first to enable downloads." />
      </div>
    )
  }

  return (
    <div>
      <PageHeader title="Downloads" subtitle="Export full documentation in your preferred format." />

      {error && <div className="glass-card p-4 border-red-500/30 bg-red-500/5 text-red-300 text-sm mb-6">{error}</div>}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {FORMATS.map((f) => (
          <GlassCard key={f.key} className="text-center">
            <f.icon className={`text-4xl mx-auto mb-4 ${f.color}`} />
            <h3 className="text-white font-semibold mb-4">{f.label}</h3>
            <button
              onClick={() => download(f.key)}
              disabled={downloading === f.key}
              className="gradient-btn w-full flex items-center justify-center gap-2 text-sm !py-2.5"
            >
              <HiArrowDownTray />
              {downloading === f.key ? 'Preparing...' : 'Download'}
            </button>
          </GlassCard>
        ))}
      </div>

      <div className="glass-card p-5 mt-6 flex items-start gap-3">
        <HiDocumentText className="text-brand-400 text-xl flex-shrink-0 mt-0.5" />
        <p className="text-slate-400 text-sm">
          Each download regenerates the full documentation report (project overview, function/class docs,
          complexity, best practices, and AI suggestions) and formats it into the selected file type.
        </p>
      </div>
    </div>
  )
}
