import { motion, AnimatePresence } from 'framer-motion'

const RANK_COLOR = ['text-yellow-400', 'text-slate-400', 'text-amber-700', 'text-slate-500']
const RANK_LABEL = ['🥇', '🥈', '🥉', '4th']

export default function GeminiCompare({ data, loading, error, onClose }) {
  if (loading) {
    return (
      <div className="mt-6 rounded-2xl p-6 animate-pulse space-y-4" style={{ background: 'linear-gradient(135deg, rgba(168,85,247,0.06), rgba(99,102,241,0.06))', border: '1px solid rgba(168,85,247,0.2)' }}>
        <div className="flex items-center gap-2">
          <span className="text-purple-400 animate-spin text-lg">⟳</span>
          <span className="text-sm text-purple-300 font-semibold">Gemini is planning the comparison…</span>
        </div>
        <p className="text-xs text-slate-600">Breaking into options → fetching prices → synthesizing ranks</p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 bg-purple-500/5 rounded-xl border border-purple-500/10" />
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="mt-6 rounded-xl p-4 bg-red-500/5 border border-red-500/20 text-sm text-red-400 flex items-center justify-between">
        <span>Comparison failed. {error}</span>
        <button onClick={onClose} className="text-xs underline ml-3">Dismiss</button>
      </div>
    )
  }

  if (!data || !data.ranked?.length) return null

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="mt-6 space-y-4"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 rounded-2xl p-4" style={{ background: 'linear-gradient(135deg, rgba(168,85,247,0.08), rgba(99,102,241,0.08))', border: '1px solid rgba(168,85,247,0.25)' }}>
          <div>
            <p className="text-sm font-bold text-purple-300 flex items-center gap-1.5">
              <span>🔮</span> Gemini AI Comparison — {data.category}
            </p>
            {data.summary && <p className="text-xs text-slate-400 mt-1">{data.summary}</p>}
          </div>
          <button onClick={onClose} className="text-slate-600 hover:text-slate-400 text-lg leading-none shrink-0">×</button>
        </div>

        {/* Ranked cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {data.ranked.map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: i * 0.08 }}
              className="rounded-xl p-4 space-y-3"
              style={{
                background: i === 0 ? 'rgba(168,85,247,0.08)' : '#1a1a2e',
                border: i === 0 ? '1px solid rgba(168,85,247,0.3)' : '1px solid #2d2d44',
              }}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-lg">{RANK_LABEL[i] || `${i + 1}.`}</span>
                <span className="text-xs font-bold text-purple-300 text-right leading-snug flex-1">{item.product}</span>
              </div>

              {item.best_price && item.best_price !== 'Not found' && (
                <div>
                  <span className="text-xl font-extrabold text-slate-100">{item.best_price}</span>
                  {item.source && <span className="text-xs text-slate-500 ml-1.5">at {item.source}</span>}
                </div>
              )}

              {item.best_for && (
                <p className="text-xs text-slate-400 italic">🎯 {item.best_for}</p>
              )}

              {item.verdict && (
                <p className="text-xs text-slate-300">{item.verdict}</p>
              )}

              {(item.pros?.length > 0 || item.cons?.length > 0) && (
                <div className="space-y-1.5 pt-1 border-t border-white/5">
                  {item.pros?.slice(0, 2).map((p, j) => (
                    <p key={j} className="text-xs text-emerald-400 flex items-start gap-1"><span>✓</span>{p}</p>
                  ))}
                  {item.cons?.slice(0, 1).map((c, j) => (
                    <p key={j} className="text-xs text-red-400 flex items-start gap-1"><span>✗</span>{c}</p>
                  ))}
                </div>
              )}
            </motion.div>
          ))}
        </div>

        <p className="text-xs text-slate-600 text-right">Powered by Gemini 2.0 Flash · prices from live retailers</p>
      </motion.div>
    </AnimatePresence>
  )
}
