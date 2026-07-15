import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { HiArrowRight } from 'react-icons/hi2'
import { FaFilePdf, FaFileCode, FaRobot } from 'react-icons/fa'

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-grid-glow pt-20 pb-28 px-6">
      <div className="max-w-5xl mx-auto text-center relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="pill mx-auto mb-6 w-fit"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-brand-400 animate-pulse" />
          Powered by RAG + Groq LLM
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-4xl md:text-6xl font-bold tracking-tight text-white leading-[1.1] mb-6"
        >
          Turn Code &amp; Documents into
          <span className="block bg-gradient-brand bg-clip-text text-transparent">
            Instant Intelligent Documentation
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="section-subtitle mb-10"
        >
          Upload source code or PDFs and let CodeDoc AI generate detailed documentation,
          analyze code quality, answer grounded questions, and produce downloadable reports —
          all backed by Retrieval-Augmented Generation so answers stay true to your content.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <Link to="/dashboard" className="gradient-btn flex items-center gap-2">
            Get Started Free <HiArrowRight />
          </Link>
          <a href="#how-it-works" className="ghost-btn">
            See How It Works
          </a>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="mt-16 flex items-center justify-center gap-10 text-slate-500 text-sm"
        >
          <span className="flex items-center gap-2"><FaFileCode className="text-brand-400" /> Source Code</span>
          <span className="flex items-center gap-2"><FaFilePdf className="text-accent-400" /> PDF Documents</span>
          <span className="flex items-center gap-2"><FaRobot className="text-brand-400" /> Grounded AI Answers</span>
        </motion.div>
      </div>

      <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-brand-600/10 rounded-full blur-3xl animate-float pointer-events-none" />
    </section>
  )
}
