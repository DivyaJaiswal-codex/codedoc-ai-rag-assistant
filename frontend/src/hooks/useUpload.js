import { useState, useCallback } from 'react'
import { api } from '../api/axiosClient.js'
import { useApp } from '../context/AppContext.jsx'

const ALLOWED_EXT = ['.pdf', '.txt', '.py', '.cpp', '.c', '.java', '.js']

export function useUpload() {
  const { sessionId, setSessionId, setFiles } = useApp()
  const [progress, setProgress] = useState(0)
  const [status, setStatus] = useState('idle') // idle | uploading | processing | done | error
  const [error, setError] = useState(null)

  const validate = (fileList) => {
    for (const file of fileList) {
      const ext = '.' + file.name.split('.').pop().toLowerCase()
      if (!ALLOWED_EXT.includes(ext)) {
        return `Unsupported file type: ${file.name}. Allowed: ${ALLOWED_EXT.join(', ')}`
      }
      if (file.size === 0) {
        return `File is empty: ${file.name}`
      }
      if (file.size > 20 * 1024 * 1024) {
        return `File too large (max 20MB): ${file.name}`
      }
    }
    return null
  }

  const upload = useCallback(async (fileList) => {
    setError(null)
    const validationError = validate(fileList)
    if (validationError) {
      setError(validationError)
      setStatus('error')
      return
    }

    const formData = new FormData()
    Array.from(fileList).forEach((f) => formData.append('files', f))
    if (sessionId) formData.append('session_id', sessionId)

    try {
      setStatus('uploading')
      setProgress(0)
      const res = await api.upload(formData, (pct) => {
        setProgress(pct)
        if (pct === 100) setStatus('processing')
      })
      const results = res.data
      setSessionId(results[0].session_id)
      setFiles((prev) => [...prev, ...results])
      setStatus('done')
    } catch (e) {
      setError(e.message)
      setStatus('error')
    }
  }, [sessionId, setSessionId, setFiles])

  return { upload, progress, status, error, setStatus }
}
