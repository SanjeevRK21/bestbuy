import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { apiUrl } from '../api'

export default function AlertsPage() {
  const [alerts, setAlerts] = useState([])
  const [loading, setLoading] = useState(true)
  const [deleting, setDeleting] = useState(null)

  const fetchAlerts = () => {
    setLoading(true)
    fetch(apiUrl('/api/alerts'))
      .then((r) => r.json())
      .then((d) => setAlerts(Array.isArray(d) ? d : []))
      .catch(() => setAlerts([]))
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchAlerts() }, [])

  const handleDelete = async (id) => {
    setDeleting(id)
    try {
      await fetch(apiUrl(`/api/alerts/${id}`), { method: 'DELETE' })
      setAlerts((prev) => prev.filter((a) => a.id !== id))
    } catch {}
    setDeleting(null)
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-100">
          Price Alerts <span className="text-slate-500 text-lg font-normal">({alerts.length})</span>
        </h1>
        <p className="text-xs text-slate-500">Alerts trigger when you search for the product again</p>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1,2,3].map((i) => (
            <div key={i} className="bg-[#1a1a2e] border border-[#2d2d44] rounded-2xl p-4 animate-pulse h-20" />
          ))}
        </div>
      ) : alerts.length === 0 ? (
        <div className="py-24 text-center">
          <div className="text-5xl mb-4">🔔</div>
          <h2 className="text-xl font-bold text-slate-200 mb-2">No active alerts</h2>
          <p className="text-sm text-slate-500 mb-6">Set a price alert on any product card to get notified when the price drops.</p>
          <Link to="/"
            className="inline-block px-6 py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-500 to-violet-500 hover:from-indigo-400 hover:to-violet-400 transition-all">
            Search products
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          <AnimatePresence>
            {alerts.map((alert, i) => (
              <motion.div
                key={alert.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ delay: i * 0.05 }}
                className="bg-[#1a1a2e] border border-[#2d2d44] rounded-2xl p-4 flex items-center justify-between gap-4 hover:border-indigo-500/30 transition-all"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-semibold text-slate-200 truncate">
                      {alert.query}
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 flex-shrink-0">
                      {alert.country?.toUpperCase()}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-slate-500">
                    <span>Target: <span className="text-emerald-400 font-semibold">{alert.target_price}</span></span>
                    {alert.email && <span>📧 {alert.email}</span>}
                    {alert.created_at && <span>Set {new Date(alert.created_at).toLocaleDateString()}</span>}
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  <Link
                    to={`/results?q=${encodeURIComponent(alert.query)}&country=${alert.country || 'in'}&currency=USD`}
                    className="text-xs px-3 py-1.5 rounded-lg border border-[#2d2d44] text-slate-500 hover:border-indigo-500/40 hover:text-indigo-400 hover:bg-indigo-500/10 transition-all"
                  >
                    Search now
                  </Link>
                  <button
                    onClick={() => handleDelete(alert.id)}
                    disabled={deleting === alert.id}
                    className="text-xs px-3 py-1.5 rounded-lg border border-[#2d2d44] text-slate-600 hover:border-red-500/40 hover:text-red-400 hover:bg-red-500/10 transition-all disabled:opacity-50"
                  >
                    {deleting === alert.id ? '…' : 'Delete'}
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  )
}
