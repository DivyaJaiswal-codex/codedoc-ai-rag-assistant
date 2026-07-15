import { Link } from 'react-router-dom'
import PageHeader from '../PageHeader.jsx'
import UploadZone from '../UploadZone.jsx'
import GlassCard from '../GlassCard.jsx'
import { useApp } from '../../context/AppContext.jsx'
import { HiDocumentText, HiChatBubbleLeftRight, HiChartBar } from 'react-icons/hi2'

export default function OverviewTab() {
  const { files, sessionId } = useApp()

  const quickLinks = [
    { to: 'documentation', label: 'Generate Documentation', icon: HiDocumentText, desc: 'Full structured docs for your upload.' },
    { to: 'chat', label: 'Chat With Content', icon: HiChatBubbleLeftRight, desc: 'Ask grounded questions, get cited answers.' },
    { to: 'analysis', label: 'Run Code Analysis', icon: HiChartBar, desc: 'Metrics, complexity, and quality scores.' },
  ]

  return (
    <div>
      <PageHeader
        title="Overview"
        subtitle="Upload your code or PDF documents to begin the RAG pipeline."
      />

      <UploadZone />

      {sessionId && files.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8">
          {quickLinks.map((q) => (
            <Link key={q.to} to={q.to}>
              <GlassCard className="h-full">
                <q.icon className="text-2xl text-brand-400 mb-3" />
                <h3 className="text-white font-semibold mb-1">{q.label}</h3>
                <p className="text-slate-400 text-sm">{q.desc}</p>
              </GlassCard>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
