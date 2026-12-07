import { motion } from 'framer-motion'

const RATING_STYLE = {
  'Good Buy':          { bg: 'bg-emerald-500/15 border-emerald-500/30', text: 'text-emerald-400', icon: '✅' },
  'Worth Considering': { bg: 'bg-amber-500/15 border-amber-500/30',   text: 'text-amber-400',   icon: '🤔' },
  'Skip It':           { bg: 'bg-red-500/15 border-red-500/30',        text: 'text-red-400',     icon: '❌' },
}

export default function VerdictSummary({ verdict, loading }) {
  if (loading) {
    return (
      <div className="mt-6 bg-[#1a1a2e] border border-[#2d2d44] rounded-2xl p-5 animate-pulse space-y-3">
        <div className="h-4 bg-[#2d2d44] rounded w-1/4" />
        <div className="h-3 bg-[#16213e] rounded w-full" />
        <div className="h-3 bg-[#16213e] rounded w-5/6" />
        <div className="flex gap-2 mt-2">
          <div className="h-6 bg-[#2d2d44] rounded-full w-20" />
          <div className="h-6 bg-[#2d2d44] rounded-full w-20" />
        </div>
      </div>
    )
  }

  if (!verdict || Object.keys(verdict).length === 0) {
    return (
      <div className="mt-6 bg-amber-500/5 border border-amber-500/20 rounded-2xl p-4 text-sm text-amber-500/80 flex items-start gap-2">
        <span className="text-lg animate-pulse">✨</span>
        <span>
          <strong className="text-amber-400">AI Verdict not available.</strong>{' '}
          Add <code className="bg-amber-500/10 px-1 rounded text-amber-300">GROQ_API_KEY</code> to{' '}
          <code className="bg-amber-500/10 px-1 rounded text-amber-300">backend/.env</code> for AI analysis.
        </span>
      </div>
    )
  }

  const ratingStyle = RATING_STYLE[verdict.rating] || RATING_STYLE['Worth Considering']

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="mt-6 space-y-3"
    >
      {/* Header + verdict */}
      <div className="relative overflow-hidden rounded-2xl p-5"
        style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.08), rgba(139,92,246,0.08))', border: '1px solid rgba(99,102,241,0.25)' }}>
        <div className="absolute -top-6 -right-6 w-24 h-24 bg-violet-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="flex items-start justify-between gap-4 mb-3">
          <h3 className="text-sm font-bold text-indigo-300 flex items-center gap-1.5">
            <motion.span animate={{ rotate: [0, 10, -10, 0] }} transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}>✨</motion.span>
            AI Verdict
          </h3>
          {verdict.rating && (
            <span className={`text-xs font-bold px-3 py-1 rounded-full border ${ratingStyle.bg} ${ratingStyle.text}`}>
              {ratingStyle.icon} {verdict.rating}
            </span>
          )}
        </div>

        <p className="text-sm text-slate-300 leading-relaxed mb-3">{verdict.verdict}</p>

        {verdict.best_for && (
          <p className="text-xs text-slate-500 italic">🎯 Best for: {verdict.best_for}</p>
        )}
      </div>

      {/* Pros & Cons */}
      {(verdict.pros?.length > 0 || verdict.cons?.length > 0) && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {verdict.pros?.length > 0 && (
            <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-xl p-4">
              <p className="text-xs font-bold text-emerald-400 mb-2">👍 Pros</p>
              <ul className="space-y-1">
                {verdict.pros.map((p, i) => (
                  <li key={i} className="text-xs text-slate-300 flex items-start gap-1.5">
                    <span className="text-emerald-500 mt-0.5">•</span> {p}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {verdict.cons?.length > 0 && (
            <div className="bg-red-500/5 border border-red-500/20 rounded-xl p-4">
              <p className="text-xs font-bold text-red-400 mb-2">👎 Cons</p>
              <ul className="space-y-1">
                {verdict.cons.map((c, i) => (
                  <li key={i} className="text-xs text-slate-300 flex items-start gap-1.5">
                    <span className="text-red-500 mt-0.5">•</span> {c}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Competitors */}
      {verdict.competitors?.length > 0 && (
        <div className="bg-[#1a1a2e] border border-[#2d2d44] rounded-xl p-4">
          <p className="text-xs font-bold text-slate-400 mb-3">🔄 Competitors to Consider</p>
          <div className="space-y-2">
            {verdict.competitors.map((c, i) => (
              <div key={i} className="flex items-start gap-2">
                <span className="text-xs font-semibold text-indigo-400 whitespace-nowrap">{c.name}</span>
                <span className="text-xs text-slate-500">— {c.reason}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  )
}
