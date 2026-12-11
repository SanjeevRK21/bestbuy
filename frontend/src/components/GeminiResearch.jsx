import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { apiUrl } from '../api'

const RATING_STYLE = {
  'Good Buy':          { bg: 'bg-emerald-500/15 border-emerald-500/30', text: 'text-emerald-400', icon: '✅' },
  'Worth Considering': { bg: 'bg-amber-500/15 border-amber-500/30',   text: 'text-amber-400',   icon: '🤔' },
  'Skip It':           { bg: 'bg-red-500/15 border-red-500/30',        text: 'text-red-400',     icon: '❌' },
}

export default function GeminiResearch({ query, country }) {
  const [state, setState] = useState('idle') // idle | loading | done | error
  const [result, setResult] = useState(null)
  const [showSteps, setShowSteps] = useState(false)

  const run = async () => {
    setState('loading')
    try {
      const r = await fetch(
        apiUrl(`/api/gemini/research?q=${encodeURIComponent(query)}&country=${country}`),
        { method: 'POST' }
      )
      if (!r.ok) throw new Error('Research failed')
      const data = await r.json()
      setResult(data)
      setState('done')
    } catch {
      setState('error')
    }
  }

  if (state === 'idle') {
    return (
      <div className="mt-6 rounded-2xl p-5" style={{ background: 'linear-gradient(135deg, rgba(168,85,247,0.06), rgba(99,102,241,0.06))', border: '1px solid rgba(168,85,247,0.2)' }}>
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-purple-300 flex items-center gap-1.5">
              <span>🔮</span> Gemini Deep Research
            </p>
            <p className="text-xs text-slate-500 mt-0.5">Agent searches prices, Reddit & price history to give you a richer verdict</p>
          </div>
          <button
            onClick={run}
            className="shrink-0 px-4 py-2 rounded-xl text-sm font-semibold text-white transition-all"
            style={{ background: 'linear-gradient(135deg, #9333ea, #6366f1)' }}
          >
            Run Research
          </button>
        </div>
      </div>
    )
  }

  if (state === 'loading') {
    return (
      <div className="mt-6 rounded-2xl p-5 animate-pulse space-y-3" style={{ background: 'linear-gradient(135deg, rgba(168,85,247,0.06), rgba(99,102,241,0.06))', border: '1px solid rgba(168,85,247,0.2)' }}>
        <div className="flex items-center gap-2">
          <span className="text-purple-400 animate-spin">⟳</span>
          <span className="text-sm text-purple-300 font-semibold">Gemini is researching...</span>
        </div>
        <div className="h-3 bg-purple-500/10 rounded w-3/4" />
        <div className="h-3 bg-purple-500/10 rounded w-5/6" />
        <p className="text-xs text-slate-600">Calling price APIs, Reddit, price history…</p>
      </div>
    )
  }

  if (state === 'error') {
    return (
      <div className="mt-6 rounded-2xl p-4 bg-red-500/5 border border-red-500/20 text-sm text-red-400 flex items-center justify-between">
        <span>Gemini research failed. Try again?</span>
        <button onClick={run} className="text-xs underline ml-3">Retry</button>
      </div>
    )
  }

  const ratingStyle = RATING_STYLE[result?.rating] || RATING_STYLE['Worth Considering']

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="mt-6 space-y-3"
      >
        {/* Header */}
        <div className="relative overflow-hidden rounded-2xl p-5" style={{ background: 'linear-gradient(135deg, rgba(168,85,247,0.1), rgba(99,102,241,0.1))', border: '1px solid rgba(168,85,247,0.3)' }}>
          <div className="absolute -top-6 -right-6 w-24 h-24 bg-purple-500/10 rounded-full blur-2xl pointer-events-none" />
          <div className="flex items-start justify-between gap-4 mb-3">
            <h3 className="text-sm font-bold text-purple-300 flex items-center gap-1.5">
              <span>🔮</span> Gemini Deep Research
            </h3>
            {result?.rating && (
              <span className={`text-xs font-bold px-3 py-1 rounded-full border ${ratingStyle.bg} ${ratingStyle.text}`}>
                {ratingStyle.icon} {result.rating}
              </span>
            )}
          </div>
          <p className="text-sm text-slate-300 leading-relaxed mb-2">{result?.verdict}</p>
          {result?.price_insight && (
            <p className="text-xs text-purple-400/80 italic">💰 {result.price_insight}</p>
          )}
          {result?.best_for && (
            <p className="text-xs text-slate-500 italic mt-1">🎯 Best for: {result.best_for}</p>
          )}
        </div>

        {/* Pros & Cons */}
        {(result?.pros?.length > 0 || result?.cons?.length > 0) && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {result?.pros?.length > 0 && (
              <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-xl p-4">
                <p className="text-xs font-bold text-emerald-400 mb-2">👍 Pros</p>
                <ul className="space-y-1">
                  {result.pros.map((p, i) => (
                    <li key={i} className="text-xs text-slate-300 flex items-start gap-1.5">
                      <span className="text-emerald-500 mt-0.5">•</span> {p}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {result?.cons?.length > 0 && (
              <div className="bg-red-500/5 border border-red-500/20 rounded-xl p-4">
                <p className="text-xs font-bold text-red-400 mb-2">👎 Cons</p>
                <ul className="space-y-1">
                  {result.cons.map((c, i) => (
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
        {result?.competitors?.length > 0 && (
          <div className="bg-[#1a1a2e] border border-[#2d2d44] rounded-xl p-4">
            <p className="text-xs font-bold text-slate-400 mb-3">🔄 Alternatives to Consider</p>
            <div className="space-y-2">
              {result.competitors.map((c, i) => (
                <div key={i} className="flex items-start gap-2">
                  <span className="text-xs font-semibold text-purple-400 whitespace-nowrap">{c.name}</span>
                  <span className="text-xs text-slate-500">— {c.reason}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Research steps (collapsed) */}
        {result?.research_steps?.length > 0 && (
          <div className="bg-[#1a1a2e] border border-[#2d2d44] rounded-xl overflow-hidden">
            <button
              onClick={() => setShowSteps((s) => !s)}
              className="w-full flex items-center justify-between px-4 py-3 text-xs text-slate-500 hover:text-slate-300 transition-colors"
            >
              <span>🔍 How Gemini researched this ({result.research_steps.length} steps)</span>
              <span>{showSteps ? '▲' : '▼'}</span>
            </button>
            {showSteps && (
              <ul className="px-4 pb-3 space-y-1">
                {result.research_steps.map((step, i) => (
                  <li key={i} className="text-xs text-slate-600 flex items-start gap-2">
                    <span className="text-purple-500 shrink-0">{i + 1}.</span> {step}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </motion.div>
    </AnimatePresence>
  )
}
