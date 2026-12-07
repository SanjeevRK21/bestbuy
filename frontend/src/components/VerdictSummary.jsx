import { motion } from 'framer-motion'

export default function VerdictSummary({ verdict, loading }) {
  if (loading) {
    return (
      <div className="mt-6 bg-[#1a1a2e] border border-[#2d2d44] rounded-2xl p-5 animate-pulse">
        <div className="h-4 bg-[#2d2d44] rounded w-1/4 mb-3" />
        <div className="h-3 bg-[#16213e] rounded w-full mb-2" />
        <div className="h-3 bg-[#16213e] rounded w-5/6 mb-2" />
        <div className="h-3 bg-[#16213e] rounded w-4/6" />
      </div>
    )
  }

  if (!verdict) {
    return (
      <div className="mt-6 bg-amber-500/5 border border-amber-500/20 rounded-2xl p-4 text-sm text-amber-500/80 flex items-start gap-2">
        <span className="text-lg animate-pulse-slow">✨</span>
        <span>
          <strong className="text-amber-400">AI Verdict not available.</strong>{' '}
          Add <code className="bg-amber-500/10 px-1 rounded text-amber-300">GROQ_API_KEY</code> to{' '}
          <code className="bg-amber-500/10 px-1 rounded text-amber-300">backend/.env</code> for AI summaries.
        </span>
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="mt-6 relative overflow-hidden rounded-2xl p-5"
      style={{
        background: 'linear-gradient(135deg, rgba(99,102,241,0.08), rgba(139,92,246,0.08))',
        border: '1px solid rgba(99,102,241,0.25)',
      }}
    >
      {/* Glow blob */}
      <div className="absolute -top-6 -right-6 w-24 h-24 bg-violet-500/10 rounded-full blur-2xl pointer-events-none" />
      <h3 className="text-sm font-bold text-indigo-300 mb-2 flex items-center gap-1.5">
        <motion.span
          animate={{ rotate: [0, 10, -10, 0] }}
          transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
        >
          ✨
        </motion.span>
        AI Verdict
      </h3>
      <p className="text-sm text-slate-300 leading-relaxed">{verdict}</p>
    </motion.div>
  )
}
