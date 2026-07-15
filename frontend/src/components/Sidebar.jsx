import { NavLink } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  HiSquares2X2, HiDocumentText, HiChatBubbleLeftRight,
  HiChartBar, HiShare, HiArrowDownTray, HiCog6Tooth, HiSparkles,
} from 'react-icons/hi2'

const TABS = [
  { to: '', label: 'Overview', icon: HiSquares2X2, end: true },
  { to: 'documentation', label: 'Documentation', icon: HiDocumentText },
  { to: 'chat', label: 'Chat', icon: HiChatBubbleLeftRight },
  { to: 'analysis', label: 'Analysis', icon: HiChartBar },
  { to: 'flowchart', label: 'Flowchart', icon: HiShare },
  { to: 'downloads', label: 'Downloads', icon: HiArrowDownTray },
  { to: 'settings', label: 'Settings', icon: HiCog6Tooth },
]

export default function Sidebar() {
  return (
    <aside className="w-64 flex-shrink-0 h-screen sticky top-0 border-r border-white/5 bg-surface-900/60 backdrop-blur-xl p-5 hidden md:flex flex-col">
      <div className="flex items-center gap-2 mb-8 px-2">
        <div className="w-9 h-9 rounded-xl bg-gradient-brand flex items-center justify-center shadow-glow">
          <HiSparkles className="text-white text-lg" />
        </div>
        <span className="font-bold text-white">CodeDoc <span className="text-brand-400">AI</span></span>
      </div>

      <nav className="flex-1 space-y-1">
        {TABS.map((tab) => (
          <NavLink
            key={tab.label}
            to={tab.to}
            end={tab.end}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 relative
               ${isActive ? 'text-white bg-white/10' : 'text-slate-400 hover:text-white hover:bg-white/5'}`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.div
                    layoutId="active-tab"
                    className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-brand rounded-r-full"
                  />
                )}
                <tab.icon className="text-lg" />
                {tab.label}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="glass-card p-4 text-xs text-slate-400 leading-relaxed">
        Answers are grounded strictly in your uploaded content using RAG + FAISS retrieval.
      </div>
    </aside>
  )
}
