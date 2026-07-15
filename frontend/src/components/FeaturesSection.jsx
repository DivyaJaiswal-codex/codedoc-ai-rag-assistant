import {
  HiDocumentText, HiChatBubbleLeftRight, HiChartBar,
  HiLightBulb, HiShare, HiArrowDownTray,
} from 'react-icons/hi2'
import { FaCode } from 'react-icons/fa'
import GlassCard from './GlassCard.jsx'

const FEATURES = [
  {
    icon: HiDocumentText,
    title: 'Auto Documentation',
    desc: 'Generate project overviews, function/class docs, complexity analysis, and best practices automatically.',
  },
  {
    icon: HiChatBubbleLeftRight,
    title: 'Chat With Your Content',
    desc: 'Ask natural-language questions and get grounded answers with cited sources and similarity scores.',
  },
  {
    icon: FaCode,
    title: 'Deep Code Analysis',
    desc: 'Get metrics on complexity, quality, readability, and maintainability across your codebase.',
  },
  {
    icon: HiLightBulb,
    title: 'AI Suggestions',
    desc: 'Receive actionable suggestions on performance, naming, security, and exception handling.',
  },
  {
    icon: HiShare,
    title: 'Flowcharts & Dependency Graphs',
    desc: 'Visualize execution flow and function call relationships automatically.',
  },
  {
    icon: HiChartBar,
    title: 'Downloadable Reports',
    desc: 'Export full documentation as polished PDF, DOCX, or Markdown files in one click.',
  },
]

export default function FeaturesSection() {
  return (
    <section id="features" className="max-w-7xl mx-auto px-6 py-24">
      <div className="text-center mb-16">
        <h2 className="section-title mb-4">Everything you need to understand your code</h2>
        <p className="section-subtitle mx-auto">
          A complete RAG-powered toolkit for developers, technical writers, and teams.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {FEATURES.map((f, i) => (
          <GlassCard key={f.title} delay={i * 0.05}>
            <div className="w-12 h-12 rounded-xl bg-gradient-brand flex items-center justify-center mb-4 shadow-glow">
              <f.icon className="text-white text-xl" />
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">{f.title}</h3>
            <p className="text-slate-400 text-sm leading-relaxed">{f.desc}</p>
          </GlassCard>
        ))}
      </div>
    </section>
  )
}
