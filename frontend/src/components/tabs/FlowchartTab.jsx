import { useState, useRef, useEffect } from 'react'
import mermaid from 'mermaid'
import { HiArrowPath, HiShare } from 'react-icons/hi2'
import PageHeader from '../PageHeader.jsx'
import EmptyState from '../EmptyState.jsx'
import GlassCard from '../GlassCard.jsx'
import { useApp } from '../../context/AppContext.jsx'
import { api } from '../../api/axiosClient.js'

mermaid.initialize({
  startOnLoad: false,
  theme: 'dark',
  themeVariables: {
    primaryColor: '#4f46e5',
    primaryTextColor: '#fff',
    primaryBorderColor: '#6366f1',
    lineColor: '#06b6d4',
    background: 'transparent',
    mainBkg: '#1a2233',
  },
})

function MermaidDiagram({ code, id }) {
  const ref = useRef(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!code) return
    let cancelled = false
    mermaid.render(`mermaid-${id}`, code)
      .then(({ svg }) => {
        if (!cancelled && ref.current) ref.current.innerHTML = svg
      })
      .catch((e) => setError('Could not render diagram from generated content.'))
    return () => { cancelled = true }
  }, [code, id])

  if (error) return <p className="text-red-300 text-sm">{error}</p>
  return <div ref={ref} className="overflow-x-auto flex justify-center py-4" />
}

export default function FlowchartTab() {
  const { sessionId } = useApp()
  const [flowchart, setFlowchart] = useState(null)
  const [graph, setGraph] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const run = async () => {
    setLoading(true)
    setError(null)
    try {
      const [flowRes, graphRes] = await Promise.allSettled([
        api.flowchart(sessionId),
        api.dependencyGraph(sessionId),
      ])
      if (flowRes.status === 'fulfilled') setFlowchart(flowRes.value.data)
      if (graphRes.status === 'fulfilled') setGraph(graphRes.value.data)
      if (flowRes.status === 'rejected' && graphRes.status === 'rejected') {
        setError(flowRes.reason.message)
      }
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  if (!sessionId) {
    return (
      <div>
        <PageHeader title="Flowchart & Dependency Graph" subtitle="Visualize program execution and function relationships." />
        <EmptyState message="Upload code files first to generate a flowchart." />
      </div>
    )
  }

  return (
    <div>
      <PageHeader
        title="Flowchart & Dependency Graph"
        subtitle="Auto-generated visualization of execution flow and function call relationships."
        action={
          <button onClick={run} disabled={loading} className="gradient-btn flex items-center gap-2 text-sm !py-2.5">
            {loading ? <HiArrowPath className="animate-spin" /> : <HiShare />}
            {flowchart ? 'Regenerate' : 'Generate'}
          </button>
        }
      />

      {error && <div className="glass-card p-4 border-red-500/30 bg-red-500/5 text-red-300 text-sm mb-6">{error}</div>}

      {!flowchart && !graph && !loading && (
        <EmptyState message="Click 'Generate' to build a flowchart and dependency graph from your uploaded code." />
      )}

      {flowchart && (
        <GlassCard hover={false} className="mb-6">
          <h3 className="text-white font-semibold mb-2">Execution Flowchart</h3>
          <p className="text-slate-400 text-sm mb-4">{flowchart.description}</p>
          <MermaidDiagram code={flowchart.mermaid} id="flow" />
        </GlassCard>
      )}

      {graph && (
        <GlassCard hover={false}>
          <h3 className="text-white font-semibold mb-4">Function Dependency Graph</h3>
          <MermaidDiagram code={graph.mermaid} id="deps" />
          {graph.edges.length === 0 && (
            <p className="text-slate-500 text-sm text-center mt-2">
              No direct function call relationships were detected in the uploaded Python files.
            </p>
          )}
        </GlassCard>
      )}
    </div>
  )
}
