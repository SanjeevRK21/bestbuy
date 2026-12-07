import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import SearchBar from '../components/SearchBar'

const FEATURES = [
  {
    icon: '💰',
    title: 'Compare Prices',
    desc: 'Instantly compare prices from Google Shopping, Flipkart, Amazon, eBay and more.',
    color: 'from-indigo-500/20 to-violet-500/20 border-indigo-500/30',
  },
  {
    icon: '💬',
    title: 'Reddit Reviews',
    desc: 'See what real users say. We search Reddit discussions and analyse sentiment.',
    color: 'from-orange-500/20 to-red-500/20 border-orange-500/30',
  },
  {
    icon: '✨',
    title: 'AI Verdict',
    desc: 'Get a 2-3 sentence AI summary of community opinion — pros, cons, and recommendation.',
    color: 'from-cyan-500/20 to-blue-500/20 border-cyan-500/30',
  },
]

export default function HomePage() {
  const navigate = useNavigate()

  const handleSearch = (q, country, currency) => {
    navigate(`/results?q=${encodeURIComponent(q)}&country=${country}&currency=${currency}`)
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-16 flex flex-col items-center">
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center mb-12"
      >
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.1, type: 'spring', stiffness: 200 }}
          className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-to-br from-indigo-500 to-violet-600 text-4xl mb-6 shadow-glow-indigo"
        >
          🛒
        </motion.div>

        <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-100 mb-4 leading-tight">
          Find the <span className="gradient-text">best price</span>
          <br />in seconds
        </h1>
        <p className="text-slate-400 text-lg max-w-xl mx-auto">
          Compare prices from dozens of stores, read Reddit reviews, and get an AI verdict — all in one search.
        </p>
      </motion.div>

      {/* Search bar */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.4 }}
        className="w-full max-w-2xl mb-16"
      >
        <SearchBar onSearch={handleSearch} loading={false} />
      </motion.div>

      {/* Feature cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 w-full max-w-3xl">
        {FEATURES.map((f, i) => (
          <motion.div
            key={f.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 + i * 0.1 }}
            className={`bg-gradient-to-br ${f.color} border rounded-2xl p-5`}
          >
            <div className="text-3xl mb-3">{f.icon}</div>
            <h3 className="font-bold text-slate-200 mb-1">{f.title}</h3>
            <p className="text-xs text-slate-500 leading-relaxed">{f.desc}</p>
          </motion.div>
        ))}
      </div>

      {/* Stats row */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7 }}
        className="flex gap-8 mt-16 text-center"
      >
        {[
          { val: '10+', label: 'Stores compared' },
          { val: 'Free', label: 'No sign-up needed' },
          { val: 'AI', label: 'Verdict on every search' },
        ].map((s) => (
          <div key={s.label}>
            <p className="text-2xl font-extrabold gradient-text">{s.val}</p>
            <p className="text-xs text-slate-600 mt-0.5">{s.label}</p>
          </div>
        ))}
      </motion.div>
    </div>
  )
}
