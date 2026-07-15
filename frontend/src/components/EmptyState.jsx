import { Link } from 'react-router-dom'
import { HiCloudArrowUp } from 'react-icons/hi2'

export default function EmptyState({ message = 'Upload a file to get started.' }) {
  return (
    <div className="glass-card p-12 text-center">
      <div className="w-14 h-14 rounded-2xl bg-white/5 mx-auto flex items-center justify-center mb-4">
        <HiCloudArrowUp className="text-2xl text-slate-400" />
      </div>
      <p className="text-slate-400 mb-4">{message}</p>
      <Link to="/dashboard" className="gradient-btn inline-block !py-2 !px-5 text-sm">
        Go to Overview
      </Link>
    </div>
  )
}
