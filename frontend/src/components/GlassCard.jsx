import { motion } from 'framer-motion'

export default function GlassCard({ children, className = '', delay = 0, hover = true }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.5, delay }}
      className={`glass-card p-6 ${hover ? 'hover:bg-white/[0.07] hover:border-white/20 hover:-translate-y-1' : ''} transition-all duration-300 ${className}`}
    >
      {children}
    </motion.div>
  )
}
