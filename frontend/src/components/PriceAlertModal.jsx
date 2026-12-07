import { useState } from 'react'
import { apiUrl } from '../api'

export default function PriceAlertModal({ query, country, currentLowestPrice, onClose }) {
  const [targetPrice, setTargetPrice] = useState(currentLowestPrice ? (currentLowestPrice * 0.9).toFixed(2) : '')
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = await fetch(apiUrl('/api/alerts'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, country, target_price: parseFloat(targetPrice), email }),
      })
      if (!res.ok) throw new Error('Failed to create alert')
      setSuccess(true)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm mx-4">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 text-xl leading-none">×</button>
        <h2 className="font-bold text-gray-800 mb-1">🔔 Price Alert</h2>
        <p className="text-sm text-gray-500 mb-4">
          Notify when <span className="font-medium text-gray-700">"{query}"</span> drops below your target
        </p>

        {success ? (
          <div className="text-center py-4">
            <p className="text-4xl mb-2">✅</p>
            <p className="text-sm font-semibold text-gray-700">Alert saved!</p>
            <p className="text-xs text-gray-400 mt-1">We'll flag it next time you search for this product.</p>
            <button onClick={onClose} className="mt-4 px-4 py-2 bg-blue-600 text-white text-sm rounded-xl hover:bg-blue-700">Done</button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="text-xs font-semibold text-gray-500 block mb-1">Target price</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={targetPrice}
                onChange={(e) => setTargetPrice(e.target.value)}
                required
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                placeholder="e.g. 850.00"
              />
              {currentLowestPrice && (
                <p className="text-xs text-gray-400 mt-1">Current lowest: {currentLowestPrice.toFixed(2)}</p>
              )}
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500 block mb-1">Email (optional)</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                placeholder="you@example.com"
              />
            </div>
            {error && <p className="text-xs text-red-500">{error}</p>}
            <button
              type="submit"
              disabled={loading || !targetPrice}
              className="w-full py-2 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
              {loading ? 'Saving…' : 'Set Alert'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
