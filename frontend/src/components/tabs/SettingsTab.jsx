import { useState } from 'react'
import PageHeader from '../PageHeader.jsx'
import GlassCard from '../GlassCard.jsx'
import { useApp } from '../../context/AppContext.jsx'
import { HiMoon, HiSun, HiTrash } from 'react-icons/hi2'

export default function SettingsTab() {
  const { sessionId, files, resetSession } = useApp()
  const [darkMode, setDarkMode] = useState(true)
  const [confirmClear, setConfirmClear] = useState(false)

  return (
    <div>
      <PageHeader title="Settings" subtitle="Manage your session and preferences." />

      <div className="space-y-6">
        <GlassCard hover={false}>
          <h3 className="text-white font-semibold mb-4">Session Info</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-slate-500 text-xs mb-1">Session ID</p>
              <p className="text-white font-mono">{sessionId || 'No active session'}</p>
            </div>
            <div>
              <p className="text-slate-500 text-xs mb-1">Files Uploaded</p>
              <p className="text-white">{files.length}</p>
            </div>
          </div>
        </GlassCard>

        <GlassCard hover={false}>
          <h3 className="text-white font-semibold mb-4">Appearance</h3>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {darkMode ? <HiMoon className="text-brand-400 text-xl" /> : <HiSun className="text-amber-400 text-xl" />}
              <div>
                <p className="text-white text-sm font-medium">Dark Mode</p>
                <p className="text-slate-500 text-xs">CodeDoc AI is optimized for dark mode.</p>
              </div>
            </div>
            <button
              onClick={() => setDarkMode(!darkMode)}
              className={`w-12 h-6 rounded-full transition-colors relative ${darkMode ? 'bg-gradient-brand' : 'bg-white/10'}`}
            >
              <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white transition-all ${darkMode ? 'left-6' : 'left-0.5'}`} />
            </button>
          </div>
        </GlassCard>

        <GlassCard hover={false} className="border-red-500/20">
          <h3 className="text-white font-semibold mb-2">Danger Zone</h3>
          <p className="text-slate-400 text-sm mb-4">
            Clear this session's uploaded files, chat history, documentation, and analysis results.
          </p>
          {!confirmClear ? (
            <button onClick={() => setConfirmClear(true)} className="ghost-btn flex items-center gap-2 text-sm !text-red-300 !border-red-500/20">
              <HiTrash /> Clear Session
            </button>
          ) : (
            <div className="flex gap-3">
              <button
                onClick={() => { resetSession(); setConfirmClear(false) }}
                className="gradient-btn !bg-red-600 !shadow-none text-sm !py-2.5"
              >
                Confirm Clear
              </button>
              <button onClick={() => setConfirmClear(false)} className="ghost-btn text-sm">Cancel</button>
            </div>
          )}
        </GlassCard>
      </div>
    </div>
  )
}
