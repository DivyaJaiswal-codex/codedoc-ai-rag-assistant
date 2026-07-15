import { HiSparkles } from 'react-icons/hi2'
import { FaGithub, FaTwitter, FaLinkedin } from 'react-icons/fa'

export default function Footer() {
  return (
    <footer id="footer" className="border-t border-white/5 mt-20">
      <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-brand flex items-center justify-center">
              <HiSparkles className="text-white" />
            </div>
            <span className="font-bold text-white">CodeDoc AI</span>
          </div>
          <p className="text-sm text-slate-400 max-w-xs">
            Intelligent code &amp; document assistant powered by Retrieval-Augmented Generation.
          </p>
        </div>

        <div>
          <h4 className="text-white font-semibold mb-3 text-sm">Product</h4>
          <ul className="space-y-2 text-sm text-slate-400">
            <li><a href="#features" className="hover:text-brand-400">Features</a></li>
            <li><a href="#how-it-works" className="hover:text-brand-400">How it Works</a></li>
            <li><a href="/dashboard" className="hover:text-brand-400">Dashboard</a></li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-semibold mb-3 text-sm">Resources</h4>
          <ul className="space-y-2 text-sm text-slate-400">
            <li><a href="#" className="hover:text-brand-400">Documentation</a></li>
            <li><a href="#" className="hover:text-brand-400">API Reference</a></li>
            <li><a href="#" className="hover:text-brand-400">Support</a></li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-semibold mb-3 text-sm">Connect</h4>
          <div className="flex gap-3">
            <a href="#" className="w-9 h-9 rounded-lg glass-card flex items-center justify-center hover:bg-white/10 transition-colors">
              <FaGithub className="text-slate-300" />
            </a>
            <a href="#" className="w-9 h-9 rounded-lg glass-card flex items-center justify-center hover:bg-white/10 transition-colors">
              <FaTwitter className="text-slate-300" />
            </a>
            <a href="#" className="w-9 h-9 rounded-lg glass-card flex items-center justify-center hover:bg-white/10 transition-colors">
              <FaLinkedin className="text-slate-300" />
            </a>
          </div>
        </div>
      </div>
      <div className="border-t border-white/5 py-6 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} CodeDoc AI. Built with React, FastAPI, and Groq.
      </div>
    </footer>
  )
}
