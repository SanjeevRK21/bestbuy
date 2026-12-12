import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'

const fade = (delay = 0) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, delay },
})

const SOURCES = [
  {
    icon: '🛍️',
    name: 'Google Shopping',
    sub: 'via Serper.dev',
    desc: '2,500 free searches/month. Country-aware results with pricing in local currency.',
  },
  {
    icon: '📦',
    name: 'eBay API',
    sub: 'eBay Finding API',
    desc: '5,000 calls/day free. Fixed-price listings only, sorted cheapest first.',
  },
  {
    icon: '🏪',
    name: 'Best Buy API',
    sub: 'Official product API · US only',
    desc: 'Includes sale & regular prices, customer ratings, and in-store availability.',
  },
  {
    icon: '🔗',
    name: 'HTML Fallback',
    sub: 'BeautifulSoup scrape',
    desc: 'Scrapes Google Shopping directly when no API key is configured. Less reliable.',
  },
]

const AI_FEATURES = [
  {
    icon: '⚡',
    name: 'Groq LLM Verdict',
    color: 'border-emerald-500/30 bg-emerald-500/5',
    badge: 'text-emerald-400',
    desc: 'Fast inference via Groq API. After fetching Reddit posts for the product, we pass the top discussions to llama-3 and ask for a 2-3 sentence buy/skip verdict with pros and cons.',
  },
  {
    icon: '🔬',
    name: 'Gemini Agentic Research',
    color: 'border-violet-500/30 bg-violet-500/5',
    badge: 'text-violet-400',
    desc: 'Multi-step tool-calling loop using Google Gemini. Steps: fetch prices → fetch Reddit → fetch price history → synthesize into structured JSON: rating/10, pros[], cons[], competitors[], price_insight.',
  },
  {
    icon: '💬',
    name: 'Gemini Product Chat',
    color: 'border-indigo-500/30 bg-indigo-500/5',
    badge: 'text-indigo-400',
    desc: "An inline chat drawer pre-seeded with the product context. Ask anything: 'Is this good for gaming?', 'What's the difference vs Model X?'",
  },
]

const LIMITATIONS = [
  'Prices are fetched live at search time — no cached catalog',
  'Best Buy API is US-only; other countries use Google Shopping',
  'Currency conversion uses a live exchange rate API (may lag by minutes)',
  'Prices may differ at checkout due to taxes, shipping, or flash sales',
  'Reddit data sourced via PRAW — may reflect older community discussions',
]

export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-16">

      {/* Page hero */}
      <motion.div {...fade(0)} className="text-center mb-12">
        <h1 className="text-4xl font-extrabold mb-3">
          <span className="gradient-text">How ShopNex Works</span>
        </h1>
        <p className="text-slate-400 text-lg">
          A transparent look at our data sources, AI layers, and what we can and can't do.
        </p>
      </motion.div>

      {/* Where prices come from */}
      <motion.section {...fade(0.1)} className="card-dark p-6 mb-6">
        <h2 className="text-lg font-bold text-slate-200 mb-1">Where prices come from</h2>
        <p className="text-sm text-slate-500 mb-5">
          We query multiple APIs in parallel and merge results into one sorted list.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {SOURCES.map((s) => (
            <div key={s.name} className="bg-[#16213e] border border-[#2d2d44] rounded-xl p-4">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xl">{s.icon}</span>
                <div>
                  <p className="text-sm font-semibold text-slate-200">{s.name}</p>
                  <p className="text-xs text-slate-600">{s.sub}</p>
                </div>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed mt-2">{s.desc}</p>
            </div>
          ))}
        </div>
        <p className="mt-4 text-xs text-slate-500 italic border-t border-[#2d2d44] pt-4">
          Results from all sources are merged, filtered by keyword relevance, and sorted by price ascending.
        </p>
      </motion.section>

      {/* AI features */}
      <motion.section {...fade(0.2)} className="mb-6">
        <h2 className="text-lg font-bold text-slate-200 mb-1">AI features</h2>
        <p className="text-sm text-slate-500 mb-5">Three AI layers work together to give you a full picture.</p>
        <div className="flex flex-col sm:flex-row gap-4">
          {AI_FEATURES.map((f) => (
            <div key={f.name} className={`flex-1 border rounded-2xl p-5 ${f.color}`}>
              <div className="text-2xl mb-2">{f.icon}</div>
              <p className={`text-sm font-bold mb-2 ${f.badge}`}>{f.name}</p>
              <p className="text-xs text-slate-400 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </motion.section>

      {/* Price History & Alerts */}
      <motion.section {...fade(0.3)} className="card-dark p-6 mb-6">
        <h2 className="text-lg font-bold text-slate-200 mb-5">Price History &amp; Alerts</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <p className="text-sm font-semibold text-slate-300 mb-2">📈 Price History</p>
            <p className="text-xs text-slate-500 leading-relaxed">
              Every search result is persisted to SQLite with a timestamp. We keep a 30-day rolling
              window per product and country. The chart uses Recharts multi-line rendering — one line
              per retailer — so you can spot price trends at a glance.
            </p>
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-300 mb-2">🔔 Price Drop Alerts</p>
            <p className="text-xs text-slate-500 leading-relaxed">
              Set a target price and your email. On every <code className="text-indigo-400 bg-indigo-500/10 px-1 rounded">/api/search</code> call,
              the backend compares live prices against all active alerts. If triggered, it sends an
              email via Resend API with a Gemini-generated explanation of why now is a good time to buy.
            </p>
          </div>
        </div>
      </motion.section>

      {/* Limitations */}
      <motion.section {...fade(0.4)} className="mb-6">
        <div className="bg-amber-500/5 border border-amber-500/20 rounded-2xl p-6">
          <h2 className="text-lg font-bold text-amber-400 mb-4">⚠ Data freshness &amp; limitations</h2>
          <ul className="space-y-2">
            {LIMITATIONS.map((l) => (
              <li key={l} className="flex items-start gap-2 text-sm text-slate-400">
                <span className="text-amber-500 mt-0.5 flex-shrink-0">•</span>
                {l}
              </li>
            ))}
          </ul>
        </div>
      </motion.section>

      {/* Architecture diagram */}
      <motion.section {...fade(0.5)} className="card-dark p-6 mb-10">
        <h2 className="text-lg font-bold text-slate-200 mb-6">Architecture</h2>
        <div className="flex flex-col items-center gap-3 overflow-x-auto">
          {/* Row 1: Browser → React → FastAPI */}
          <div className="flex items-center gap-2 flex-wrap justify-center">
            <ArchBox label="Browser" color="border-slate-500/40 text-slate-400" />
            <Arrow />
            <ArchBox label="React SPA" color="border-indigo-500/50 text-indigo-400" />
            <Arrow />
            <ArchBox label="FastAPI" color="border-indigo-500/50 text-indigo-400" />
          </div>
          {/* Arrow down */}
          <span className="text-slate-600 text-lg">↓</span>
          {/* Row 2: External services */}
          <div className="flex flex-wrap gap-2 justify-center">
            <ArchBox label="Serper.dev" color="border-amber-500/40 text-amber-400" small />
            <ArchBox label="eBay API" color="border-amber-500/40 text-amber-400" small />
            <ArchBox label="Best Buy API" color="border-amber-500/40 text-amber-400" small />
            <ArchBox label="PRAW Reddit" color="border-orange-500/40 text-orange-400" small />
            <ArchBox label="Groq LLM" color="border-violet-500/40 text-violet-400" small />
            <ArchBox label="Gemini AI" color="border-violet-500/40 text-violet-400" small />
            <ArchBox label="Resend Email" color="border-cyan-500/40 text-cyan-400" small />
          </div>
          {/* Legend */}
          <div className="flex flex-wrap gap-4 mt-2 justify-center text-xs text-slate-600">
            <span><span className="text-indigo-400">■</span> App layer</span>
            <span><span className="text-violet-400">■</span> AI services</span>
            <span><span className="text-amber-400">■</span> Data sources</span>
            <span><span className="text-cyan-400">■</span> Notifications</span>
          </div>
        </div>
      </motion.section>

      {/* CTA */}
      <motion.div {...fade(0.6)} className="text-center">
        <Link to="/" className="btn-gradient inline-block px-8 py-3 rounded-xl text-base font-semibold shadow-lg">
          Try ShopNex
        </Link>
      </motion.div>

    </div>
  )
}

function ArchBox({ label, color, small = false }) {
  return (
    <div className={`border rounded-lg font-mono font-semibold whitespace-nowrap ${color} ${small ? 'px-3 py-1 text-xs' : 'px-4 py-2 text-sm'} bg-[#16213e]`}>
      {label}
    </div>
  )
}

function Arrow() {
  return <span className="text-slate-600 text-lg font-light">→</span>
}
