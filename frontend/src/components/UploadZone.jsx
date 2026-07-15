import { useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { HiCloudArrowUp, HiDocumentCheck, HiExclamationTriangle } from 'react-icons/hi2'
import { useUpload } from '../hooks/useUpload.js'
import { useApp } from '../context/AppContext.jsx'

const FORMATS = ['PDF', 'TXT', 'PY', 'CPP', 'C', 'JAVA', 'JS']

export default function UploadZone() {
  const inputRef = useRef(null)
  const [dragOver, setDragOver] = useState(false)
  const { upload, progress, status, error } = useUpload()
  const { files } = useApp()

  const handleFiles = (fileList) => {
    if (fileList && fileList.length) upload(fileList)
  }

  return (
    <div className="space-y-4">
      <motion.div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragOver(false)
          handleFiles(e.dataTransfer.files)
        }}
        onClick={() => inputRef.current?.click()}
        animate={{ scale: dragOver ? 1.01 : 1 }}
        className={`glass-card border-2 border-dashed ${dragOver ? 'border-brand-400 bg-brand-500/5' : 'border-white/10'}
                    p-12 text-center cursor-pointer transition-colors duration-200`}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          hidden
          accept=".pdf,.txt,.py,.cpp,.c,.java,.js"
          onChange={(e) => handleFiles(e.target.files)}
        />

        <motion.div
          animate={{ y: dragOver ? -6 : 0 }}
          className="w-16 h-16 rounded-2xl bg-gradient-brand mx-auto flex items-center justify-center mb-4 shadow-glow"
        >
          <HiCloudArrowUp className="text-3xl text-white" />
        </motion.div>

        <h3 className="text-white font-semibold text-lg mb-1">
          Drag &amp; drop files here
        </h3>
        <p className="text-slate-400 text-sm mb-4">or click to browse from your computer</p>

        <div className="flex flex-wrap justify-center gap-2">
          {FORMATS.map((f) => (
            <span key={f} className="pill">{f}</span>
          ))}
        </div>
      </motion.div>

      <AnimatePresence>
        {(status === 'uploading' || status === 'processing') && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="glass-card p-5"
          >
            <div className="flex justify-between text-sm mb-2">
              <span className="text-slate-300">
                {status === 'uploading' ? 'Uploading...' : 'Processing & embedding content...'}
              </span>
              <span className="text-brand-400 font-mono">{status === 'uploading' ? `${progress}%` : ''}</span>
            </div>
            <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-brand rounded-full"
                initial={{ width: '0%' }}
                animate={{ width: status === 'uploading' ? `${progress}%` : '100%' }}
                transition={status === 'processing' ? { duration: 1.2, repeat: Infinity, repeatType: 'reverse' } : {}}
              />
            </div>
            {status === 'processing' && (
              <p className="text-xs text-slate-500 mt-2 font-mono">
                Extract text → Chunk → Embed → Store in FAISS → Ready for chat
              </p>
            )}
          </motion.div>
        )}

        {status === 'error' && error && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="glass-card p-4 border-red-500/30 bg-red-500/5 flex items-center gap-3"
          >
            <HiExclamationTriangle className="text-red-400 text-xl flex-shrink-0" />
            <p className="text-red-300 text-sm">{error}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {files.length > 0 && (
        <div className="space-y-2">
          {files.map((f, i) => (
            <motion.div
              key={f.filename + i}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="glass-card p-4 flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <HiDocumentCheck className="text-green-400 text-xl flex-shrink-0" />
                <div>
                  <p className="text-white text-sm font-medium">{f.filename}</p>
                  <p className="text-slate-500 text-xs">{f.file_type} · {f.num_chunks} chunks indexed</p>
                </div>
              </div>
              <span className="pill">Ready</span>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}
