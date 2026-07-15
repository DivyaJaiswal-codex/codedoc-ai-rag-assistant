import { useState } from 'react'
import { motion } from 'framer-motion'
import ReactMarkdown from 'react-markdown'
import { HiSparkles, HiArrowPath } from 'react-icons/hi2'
import PageHeader from '../PageHeader.jsx'
import EmptyState from '../EmptyState.jsx'
import GlassCard from '../GlassCard.jsx'
import { useApp } from '../../context/AppContext.jsx'
import { api } from '../../api/axiosClient.js'

const SECTION_LABELS = {
  project_overview: 'Project Overview',
  summary: 'Summary',
  function_documentation: 'Function Documentation',
  class_documentation: 'Class Documentation',
  variables: 'Variables',
  libraries_used: 'Libraries Used',
  algorithm_explanation: 'Algorithm Explanation',
  time_complexity: 'Time Complexity',
  space_complexity: 'Space Complexity',
  best_practices: 'Best Practices',
  ai_suggestions: 'AI Suggestions',
}

export default function DocumentationTab() {
  const { sessionId, documentation, setDocumentation } = useApp()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const generate = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await api.documentation(sessionId)
      setDocumentation(res.data)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  if (!sessionId) {
    return (
      <div>
        <PageHeader title="Documentation" subtitle="AI-generated documentation for your uploaded content." />
        <EmptyState message="Upload a file first to generate documentation." />
      </div>
    )
  }

  return (
    <div>
      <PageHeader
        title="Documentation"
        subtitle="AI-generated documentation grounded in your uploaded content."
        action={
          <button onClick={generate} disabled={loading} className="gradient-btn flex items-center gap-2 text-sm !py-2.5">
            {loading ? <HiArrowPath className="animate-spin" /> : <HiSparkles />}
            {documentation ? 'Regenerate' : 'Generate Documentation'}
          </button>
        }
      />

      {error && (
        <div className="glass-card p-4 border-red-500/30 bg-red-500/5 text-red-300 text-sm mb-6">{error}</div>
      )}

      {loading && !documentation && (
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="glass-card p-6 animate-pulse">
              <div className="h-4 bg-white/10 rounded w-1/3 mb-3" />
              <div className="h-3 bg-white/5 rounded w-full mb-2" />
              <div className="h-3 bg-white/5 rounded w-5/6" />
            </div>
          ))}
        </div>
      )}

      {!loading && !documentation && (
        <EmptyState message="Click 'Generate Documentation' to analyze your uploaded content with AI." />
      )}

      {documentation && (
        <div className="space-y-4">
          {Object.entries(SECTION_LABELS).map(([key, label], i) => (
            <motion.div
              key={key}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
            >
              <GlassCard hover={false}>
                <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-400" /> {label}
                </h3>
                <div className="md-content text-sm">
                  <ReactMarkdown>{documentation[key] || '_No content generated for this section._'}</ReactMarkdown>
                </div>
              </GlassCard>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}
