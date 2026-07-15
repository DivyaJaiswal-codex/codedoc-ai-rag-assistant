import axios from 'axios'

// Vite dev server proxies /api -> http://localhost:8000 (see vite.config.js)
const client = axios.create({
  baseURL: '/api',
  timeout: 60000,
})

client.interceptors.response.use(
  (res) => res,
  (err) => {
    const message =
      err?.response?.data?.detail ||
      err?.message ||
      'Something went wrong. Please try again.'
    return Promise.reject(new Error(message))
  }
)

export const api = {
  upload: (formData, onProgress) =>
    client.post('/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (evt) => {
        if (onProgress && evt.total) {
          onProgress(Math.round((evt.loaded * 100) / evt.total))
        }
      },
    }),

  chat: (payload) => client.post('/chat', payload),

  documentation: (sessionId) => client.post('/documentation', { session_id: sessionId }),

  analyze: (sessionId) => client.get(`/analyze/${sessionId}`),

  flowchart: (sessionId) => client.get(`/analyze/${sessionId}/flowchart`),

  dependencyGraph: (sessionId) => client.get(`/analyze/${sessionId}/graph`),

  download: (sessionId, format) =>
    client.post(
      '/download',
      { session_id: sessionId, format },
      { responseType: 'blob' }
    ),
}

export default client
