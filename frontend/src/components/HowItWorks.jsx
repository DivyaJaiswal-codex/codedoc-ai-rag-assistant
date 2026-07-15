import { motion } from 'framer-motion'
import { HiCloudArrowUp, HiCpuChip, HiChatBubbleLeftRight, HiDocumentArrowDown } from 'react-icons/hi2'

const STEPS = [
  { icon: HiCloudArrowUp, title: 'Upload', desc: 'Drag & drop your code files or PDF documents.' },
  { icon: HiCpuChip, title: 'Process', desc: 'Text is extracted, chunked, embedded, and stored in FAISS.' },
  { icon: HiChatBubbleLeftRight, title: 'Interact', desc: 'Chat, generate docs, and analyze — all grounded in your content.' },
  { icon: HiDocumentArrowDown, title: 'Export', desc: 'Download polished reports as PDF, DOCX, or Markdown.' },
]

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="max-w-7xl mx-auto px-6 py-24">
      <div className="text-center mb-16">
        <h2 className="section-title mb-4">How It Works</h2>
        <p className="section-subtitle mx-auto">From upload to grounded answers in four simple steps.</p>
      </div>

      <div className="relative grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="hidden md:block absolute top-10 left-[12%] right-[12%] h-px bg-gradient-to-r from-transparent via-brand-500/40 to-transparent" />
        {STEPS.map((s, i) => (
          <motion.div
            key={s.title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: i * 0.1 }}
            className="relative text-center"
          >
            <div className="w-20 h-20 mx-auto rounded-2xl glass-card flex items-center justify-center mb-4 relative z-10">
              <s.icon className="text-2xl text-brand-400" />
            </div>
            <div className="text-xs font-mono text-accent-400 mb-1">STEP {i + 1}</div>
            <h3 className="text-white font-semibold mb-2">{s.title}</h3>
            <p className="text-slate-400 text-sm">{s.desc}</p>
          </motion.div>
        ))}
      </div>
    </section>
  )
}
