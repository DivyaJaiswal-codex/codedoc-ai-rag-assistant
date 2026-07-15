import { useState, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import ReactMarkdown from 'react-markdown'
import { HiPaperAirplane, HiUser, HiSparkles } from 'react-icons/hi2'
import PageHeader from '../PageHeader.jsx'
import EmptyState from '../EmptyState.jsx'
import { useApp } from '../../context/AppContext.jsx'
import { api } from '../../api/axiosClient.js'

const SUGGESTED = [
  'What is this project about?',
  'Summarize the main content.',
  'Which function handles the core logic?',
  'Explain the main algorithm used.',
]

export default function ChatTab() {
  const { sessionId, chatHistory, addChatMessage } = useApp()
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [chatHistory, loading])

  const send = async (question) => {
    const q = question ?? input
    if (!q.trim() || loading) return
    addChatMessage({ role: 'user', content: q })
    setInput('')
    setLoading(true)
    try {
      const res = await api.chat({ session_id: sessionId, question: q, top_k: 4 })
      addChatMessage({
        role: 'assistant',
        content: res.data.answer,
        sources: res.data.sources,
        grounded: res.data.grounded,
      })
    } catch (e) {
      addChatMessage({ role: 'assistant', content: `⚠️ ${e.message}`, sources: [], grounded: false })
    } finally {
      setLoading(false)
    }
  }

  if (!sessionId) {
    return (
      <div>
        <PageHeader title="Chat" subtitle="Ask questions grounded in your uploaded content." />
        <EmptyState message="Upload a file first to start chatting." />
      </div>
    )
  }

  return (
    <div className="flex flex-col h-[calc(100vh-6rem)]">
      <PageHeader title="Chat With Your Document" subtitle="Answers are grounded strictly in your uploaded content via RAG." />

      <div className="flex-1 overflow-y-auto glass-card p-6 mb-4 space-y-5">
        {chatHistory.length === 0 && (
          <div className="flex flex-wrap gap-2">
            {SUGGESTED.map((s) => (
              <button key={s} onClick={() => send(s)} className="ghost-btn text-xs !py-2">
                {s}
              </button>
            ))}
          </div>
        )}

        {chatHistory.map((msg, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
          >
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
              msg.role === 'user' ? 'bg-white/10' : 'bg-gradient-brand shadow-glow'
            }`}>
              {msg.role === 'user' ? <HiUser className="text-slate-300 text-sm" /> : <HiSparkles className="text-white text-sm" />}
            </div>

            <div className={`max-w-[75%] rounded-2xl px-4 py-3 ${
              msg.role === 'user' ? 'bg-brand-600/20 border border-brand-500/20' : 'bg-white/5 border border-white/10'
            }`}>
              <div className="md-content text-sm text-slate-200">
                <ReactMarkdown>{msg.content}</ReactMarkdown>
              </div>

              {msg.sources && msg.sources.length > 0 && (
                <div className="mt-3 pt-3 border-t border-white/10 space-y-1.5">
                  <p className="text-xs text-slate-500 font-medium mb-1">Sources</p>
                  {msg.sources.map((s, j) => (
                    <div key={j} className="flex items-center justify-between text-xs bg-black/20 rounded-lg px-3 py-1.5">
                      <span className="text-slate-400 truncate">{s.filename} · chunk #{s.chunk_index}</span>
                      <span className="text-accent-400 font-mono ml-2 flex-shrink-0">{(s.similarity_score * 100).toFixed(1)}%</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        ))}

        {loading && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-brand shadow-glow flex items-center justify-center">
              <HiSparkles className="text-white text-sm animate-pulse" />
            </div>
            <div className="bg-white/5 border border-white/10 rounded-2xl px-4 py-3 flex gap-1.5 items-center">
              {[0, 1, 2].map((i) => (
                <motion.span
                  key={i}
                  className="w-1.5 h-1.5 bg-brand-400 rounded-full"
                  animate={{ opacity: [0.3, 1, 0.3] }}
                  transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
                />
              ))}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="flex gap-3">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && send()}
          placeholder="Ask something about your uploaded content..."
          className="flex-1 glass-card !bg-white/5 px-5 py-3.5 text-sm text-white placeholder:text-slate-500 outline-none focus:ring-2 focus:ring-brand-500/50"
        />
        <button onClick={() => send()} disabled={loading} className="gradient-btn !px-5">
          <HiPaperAirplane className="text-lg" />
        </button>
      </div>
    </div>
  )
}
