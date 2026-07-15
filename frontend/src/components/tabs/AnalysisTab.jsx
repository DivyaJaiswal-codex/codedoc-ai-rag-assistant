import { useState } from 'react'
import { motion } from 'framer-motion'
import { HiArrowPath, HiChartBar } from 'react-icons/hi2'
import PageHeader from '../PageHeader.jsx'
import EmptyState from '../EmptyState.jsx'
import GlassCard from '../GlassCard.jsx'
import { useApp } from '../../context/AppContext.jsx'
import { api } from '../../api/axiosClient.js'

function ScoreRing({ label, value }) {
  const color = value >= 75 ? '#22d3ee' : value >= 50 ? '#818cf8' : '#f87171'
  const circumference = 2 * Math.PI * 42
  const offset = circumference - (value / 100) * circumference
  return (
    <div className="flex flex-col items-center">
      <svg width="100" height="100" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="8" />
        <motion.circle
          cx="50" cy="50" r="42" fill="none" stroke={color} strokeWidth="8" strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1, ease: 'easeOut' }}
          transform="rotate(-90 50 50)"
        />
        <text x="50" y="55" textAnchor="middle" fontSize="20" fontWeight="700" fill="white">{value}</text>
      </svg>
      <p className="text-slate-400 text-xs mt-1 text-center">{label}</p>
    </div>
  )
}

function Metric({ label, value }) {
  return (
    <div className="glass-card p-5 text-center">
      <p className="text-2xl font-bold text-white">{value}</p>
      <p className="text-slate-500 text-xs mt-1">{label}</p>
    </div>
  )
}

export default function AnalysisTab() {
  const { sessionId, analysis, setAnalysis } = useApp()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const run = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await api.analyze(sessionId)
      setAnalysis(res.data)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  if (!sessionId) {
    return (
      <div>
        <PageHeader title="Code Analysis" subtitle="Metrics, complexity, and quality scores for your code." />
        <EmptyState message="Upload a file first to run analysis." />
      </div>
    )
  }

  return (
    <div>
      <PageHeader
        title="Code Analysis"
        subtitle="Static analysis metrics and AI-driven quality scoring."
        action={
          <button onClick={run} disabled={loading} className="gradient-btn flex items-center gap-2 text-sm !py-2.5">
            {loading ? <HiArrowPath className="animate-spin" /> : <HiChartBar />}
            {analysis ? 'Re-run Analysis' : 'Run Analysis'}
          </button>
        }
      />

      {error && <div className="glass-card p-4 border-red-500/30 bg-red-500/5 text-red-300 text-sm mb-6">{error}</div>}

      {!analysis && !loading && <EmptyState message="Click 'Run Analysis' to analyze your uploaded code." />}

      {loading && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="glass-card p-5 h-20 animate-pulse" />
          ))}
        </div>
      )}

      {analysis && !loading && (
        <div className="space-y-8">
          <GlassCard hover={false}>
            <h3 className="text-white font-semibold mb-6 text-center md:text-left">Quality Scores</h3>
            <div className="flex justify-center gap-8 flex-wrap">
              <ScoreRing label="Code Quality" value={analysis.code_quality_score} />
              <ScoreRing label="Readability" value={analysis.readability_score} />
              <ScoreRing label="Maintainability" value={analysis.maintainability_score} />
            </div>
          </GlassCard>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Metric label="Files" value={analysis.num_files} />
            <Metric label="Functions" value={analysis.num_functions} />
            <Metric label="Classes" value={analysis.num_classes} />
            <Metric label="Imports" value={analysis.num_imports} />
            <Metric label="Lines of Code" value={analysis.lines_of_code} />
            <Metric label="Cyclomatic Complexity" value={analysis.cyclomatic_complexity} />
            <Metric label="Languages" value={analysis.languages.join(', ')} />
          </div>

          <GlassCard hover={false}>
            <h3 className="text-white font-semibold mb-4">AI Suggestions</h3>
            <ul className="space-y-2">
              {analysis.suggestions.map((s, i) => (
                <li key={i} className="flex gap-3 text-sm text-slate-300">
                  <span className="text-brand-400 mt-0.5">•</span> {s}
                </li>
              ))}
            </ul>
          </GlassCard>
        </div>
      )}
    </div>
  )
}
