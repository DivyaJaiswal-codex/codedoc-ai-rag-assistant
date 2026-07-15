import { Link } from 'react-router-dom'
import { HiSparkles } from 'react-icons/hi2'
import { motion } from 'framer-motion'

export default function Navbar() {
  return (
    <motion.nav
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="sticky top-0 z-50 backdrop-blur-xl bg-surface-900/70 border-b border-white/5"
    >
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-brand flex items-center justify-center shadow-glow group-hover:scale-105 transition-transform">
            <HiSparkles className="text-white text-lg" />
          </div>
          <span className="font-bold text-lg text-white tracking-tight">
            CodeDoc <span className="text-brand-400">AI</span>
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-8 text-sm text-slate-300">
          <a href="#features" className="hover:text-white transition-colors">Features</a>
          <a href="#how-it-works" className="hover:text-white transition-colors">How it Works</a>
          <a href="#footer" className="hover:text-white transition-colors">Contact</a>
        </div>

        <Link to="/dashboard" className="gradient-btn !py-2 !px-5 text-sm">
          Launch App
        </Link>
      </div>
    </motion.nav>
  )
}
