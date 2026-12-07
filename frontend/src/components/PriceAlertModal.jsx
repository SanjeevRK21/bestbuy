import { useState } from 'react'
import { motion } from 'framer-motion'
import { apiUrl } from '../api'

export default function PriceAlertModal({ query, country, currentLowestPrice, onClose }) {
  const [targetPrice, setTargetPrice] = useState(currentLowestPrice ? (currentLowestPrice * 0.9).toFixed(2) : '')
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true); setError('')
    try {
      const res = await fetch(apiUrl('/api/alerts'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, country, target_price: parseFloat(targetPrice), email }),
      })
      if (!res.ok) throw new Error('Failed to create alert')
      setSuccess(true)
    } catch (e) { setError(e.message) }
    finally { setLoading(false) }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className="relative bg-[#1a1a2e] border border-[#2d2d44] rounded-2xl shadow-2xl p-6 w-full max-w-sm mx-4"
      >
        <div className="absolute inset-0 rounded-2xl overflow-hidden pointer-events-none">
          <div className="absolute -top-10 -right-10 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl" />
        </div>

        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-500 hover:text-slate-200 w-7 h-7 rounded-lg hover:bg-[#2d2d44] transition-all flex items-center justify-center text-xl"
        >×</button>

        <h2 className="font-bold text-slate-100 mb-1 flex items-center gap-2">
          <span>🔔</span> Price Alert
        </h2>
        <p className="text-sm text-slate-500 mb-5">
          Notify when <span className="font-medium text-slate-300">"{query}"</span> drops below your target
        </p>

        {success ? (
          <div className="text-center py-4">
            <motion.p
              initial={{ scale: 0 }} animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 300 }}
              className="text-4xl mb-3"
            >✅</motion.p>
            <p className="text-sm font-semibold text-slate-200">Alert saved!</p>
            <p className="text-xs text-slate-500 mt-1">We'll flag it next time you search for this product.</p>
            <button
              onClick={onClose}
              className="mt-4 px-5 py-2 btn-gradient rounded-xl text-sm"
            >Done</button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-slate-500 block mb-1.5">Target price</label>
              <input
                type="number" step="0.01" min="0"
                value={targetPrice}
                onChange={(e) => setTargetPrice(e.target.value)}
                required
                className="input-dark w-full px-3 py-2 text-sm"
                placeholder="e.g. 850.00"
              />
              {currentLowestPrice && (
                <p className="text-xs text-slate-600 mt-1">Current lowest: {currentLowestPrice.toFixed(2)}</p>
              )}
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-500 block mb-1.5">Email (optional)</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-dark w-full px-3 py-2 text-sm"
                placeholder="you@example.com"
              />
            </div>
            {error && <p className="text-xs text-red-400">{error}</p>}
            <button
              type="submit"
              disabled={loading || !targetPrice}
              className="w-full py-2.5 btn-gradient rounded-xl text-sm shadow-glow-indigo"
            >
              {loading ? 'Saving…' : 'Set Alert'}
            </button>
          </form>
        )}
      </motion.div>
    </div>
  )
}
