import { useNavigate, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import SearchBar from '../components/SearchBar'

const FEATURES = [
  {
    icon: '🔍',
    title: 'Multi-source Search',
    desc: 'Google Shopping, eBay, and Best Buy searched simultaneously and merged.',
    color: 'from-indigo-500/10 to-indigo-500/5 border-indigo-500/20',
  },
  {
    icon: '✨',
    title: 'AI Verdict',
    desc: 'Groq LLM gives a 2-3 sentence buy/skip recommendation based on Reddit community opinion.',
    color: 'from-violet-500/10 to-violet-500/5 border-violet-500/20',
  },
  {
    icon: '📈',
    title: '30-Day Price History',
    desc: 'SQLite-backed price chart per retailer. See if now is a good time to buy.',
    color: 'from-cyan-500/10 to-cyan-500/5 border-cyan-500/20',
  },
  {
    icon: '🔔',
    title: 'Price Drop Alerts',
    desc: 'Set a target price and get an email when it\'s hit — with AI-generated reasoning.',
    color: 'from-amber-500/10 to-amber-500/5 border-amber-500/20',
  },
]

const POPULAR = ['iPhone 16', 'RTX 4090', 'AirPods Pro', 'PS5', 'MacBook Air M3', 'Sony WH-1000XM5']

const STEPS = [
  { num: '1', label: 'Search', desc: 'Type a product name, pick your country' },
  { num: '2', label: 'Compare', desc: 'We search multiple stores in parallel and merge results' },
  { num: '3', label: 'Decide', desc: 'AI verdict + price history + Reddit reviews help you buy smart' },
]

const REGIONS = [
  '🇺🇸 US', '🇮🇳 India', '🇬🇧 UK', '🇦🇺 Australia',
  '🇨🇦 Canada', '🇩🇪 Germany', '🇦🇪 UAE', '🇸🇬 Singapore',
]

const STATS = [
  { val: '3 Stores', label: 'Searched in parallel' },
  { val: 'Free', label: 'No sign-up needed' },
  { val: 'AI', label: 'Verdict on every search' },
]

const fade = (delay = 0) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, delay },
})

export default function HomePage() {
  const navigate = useNavigate()

  const handleSearch = (q, country, currency) => {
    navigate(`/results?q=${encodeURIComponent(q)}&country=${country}&currency=${currency}`)
  }

  const scrollToSearch = () => {
    document.getElementById('search-section')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-16 flex flex-col items-center gap-16">

      {/* Hero */}
      <motion.div {...fade(0)} className="text-center max-w-2xl">
        <motion.img
          src="/shopnex-favicon.png"
          alt="ShopNex"
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.1, type: 'spring', stiffness: 200 }}
          className="w-20 h-20 mb-6 mx-auto drop-shadow-[0_0_20px_rgba(139,92,246,0.7)]"
        />
        <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-100 mb-4 leading-tight">
          Find the <span className="gradient-text">best price.</span>
          <br />Skip the guesswork.
        </h1>
        <p className="text-slate-400 text-lg mb-8 leading-relaxed">
          Compare prices from Google Shopping, eBay &amp; Best Buy, read Reddit reviews,
          and get an AI buy/skip verdict — instantly.
        </p>
        <div className="flex flex-wrap gap-3 justify-center">
          <button
            onClick={scrollToSearch}
            className="btn-gradient px-7 py-3 rounded-xl text-base font-semibold shadow-lg"
          >
            Start Searching
          </button>
          <Link
            to="/demo"
            className="px-7 py-3 rounded-xl text-base font-semibold border border-[#2d2d44] text-slate-300 hover:border-indigo-500/50 hover:text-indigo-300 transition-all"
          >
            See Demo →
          </Link>
        </div>
      </motion.div>

      {/* Search bar */}
      <motion.div {...fade(0.15)} id="search-section" className="w-full flex flex-col items-center gap-4">
        <SearchBar onSearch={handleSearch} loading={false} />

        {/* Popular searches */}
        <div className="flex flex-wrap gap-2 items-center justify-center mt-1">
          <span className="text-xs text-slate-600 font-medium">Try searching:</span>
          {POPULAR.map((chip) => (
            <button
              key={chip}
              onClick={() => handleSearch(chip, 'us', 'USD')}
              className="border border-[#2d2d44] text-slate-400 hover:border-indigo-500/50 hover:text-indigo-300 text-xs px-3 py-1.5 rounded-full transition-all"
            >
              {chip}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Feature cards */}
      <motion.div {...fade(0.25)} className="w-full">
        <h2 className="text-center text-lg font-bold text-slate-300 mb-6">Everything you need to shop smart</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.08 }}
              className={`card-dark bg-gradient-to-br ${f.color} p-5`}
            >
              <div className="text-3xl mb-3">{f.icon}</div>
              <h3 className="font-bold text-slate-200 mb-1.5">{f.title}</h3>
              <p className="text-xs text-slate-500 leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* How it works */}
      <motion.div {...fade(0.4)} className="w-full">
        <h2 className="text-center text-lg font-bold text-slate-300 mb-8">How it works</h2>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          {STEPS.map((step, i) => (
            <div key={step.num} className="flex flex-col sm:flex-row items-center gap-4">
              <div className="flex flex-col items-center text-center max-w-[160px]">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center text-white font-extrabold text-lg mb-3 shadow-lg">
                  {step.num}
                </div>
                <p className="font-bold text-slate-200 text-sm mb-1">{step.label}</p>
                <p className="text-xs text-slate-500 leading-relaxed">{step.desc}</p>
              </div>
              {i < STEPS.length - 1 && (
                <span className="text-slate-600 text-2xl font-light rotate-90 sm:rotate-0">→</span>
              )}
            </div>
          ))}
        </div>
      </motion.div>

      {/* Supported regions */}
      <motion.div {...fade(0.5)} className="w-full text-center">
        <p className="text-xs text-slate-600 font-medium uppercase tracking-widest mb-4">Supported regions</p>
        <div className="flex flex-wrap gap-2 justify-center">
          {REGIONS.map((r) => (
            <span key={r} className="bg-[#1a1a2e] border border-[#2d2d44] text-slate-400 text-xs px-3 py-1 rounded-full">
              {r}
            </span>
          ))}
        </div>
      </motion.div>

      {/* Stats */}
      <motion.div {...fade(0.6)} className="flex flex-wrap gap-10 justify-center text-center">
        {STATS.map((s) => (
          <div key={s.label}>
            <p className="text-2xl font-extrabold gradient-text">{s.val}</p>
            <p className="text-xs text-slate-600 mt-1">{s.label}</p>
          </div>
        ))}
      </motion.div>

    </div>
  )
}
