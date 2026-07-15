import { createContext, useContext, useState, useCallback } from 'react'

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [sessionId, setSessionId] = useState(null)
  const [files, setFiles] = useState([]) // [{filename, file_type, num_chunks}]
  const [documentation, setDocumentation] = useState(null)
  const [analysis, setAnalysis] = useState(null)
  const [chatHistory, setChatHistory] = useState([]) // [{role, content, sources}]

  const resetSession = useCallback(() => {
    setSessionId(null)
    setFiles([])
    setDocumentation(null)
    setAnalysis(null)
    setChatHistory([])
  }, [])

  const addChatMessage = useCallback((message) => {
    setChatHistory((prev) => [...prev, message])
  }, [])

  const value = {
    sessionId,
    setSessionId,
    files,
    setFiles,
    documentation,
    setDocumentation,
    analysis,
    setAnalysis,
    chatHistory,
    addChatMessage,
    resetSession,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
