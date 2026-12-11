import { useState, useEffect } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { apiUrl } from '../api'
import { useWishlist } from '../hooks/useWishlist'
import PriceCard from '../components/PriceCard'
import FilterBar from '../components/FilterBar'
import ShareButton from '../components/ShareButton'
import PriceAlertModal from '../components/PriceAlertModal'
import GeminiCompare from '../components/GeminiCompare'

export default function ResultsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
  const wishlist = useWishlist()

  const COUNTRY_CURRENCY = { us:'USD', in:'INR', gb:'GBP', au:'AUD', ca:'CAD', de:'EUR', ae:'AED', sg:'SGD' }
  const q = searchParams.get('q') || ''
  const country = searchParams.get('country') || 'in'
  const currency = COUNTRY_CURRENCY[country] || 'USD'

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [allPrices, setAllPrices] = useState(null)
  const [filteredPrices, setFilteredPrices] = useState(null)
  const [triggeredAlerts, setTriggeredAlerts] = useState([])
  const [alertItem, setAlertItem] = useState(null)
  const [compareState, setCompareState] = useState('idle') // idle | loading | done | error
  const [compareData, setCompareData] = useState(null)
  const [compareError, setCompareError] = useState(null)

  useEffect(() => {
    if (!q) return
    setLoading(true)
    setError(null)
    setAllPrices(null)
    setFilteredPrices(null)
    setTriggeredAlerts([])

    fetch(apiUrl(`/api/search?q=${encodeURIComponent(q)}&country=${country}&currency=${currency}`))
      .then((r) => {
        if (!r.ok) return r.json().then((e) => { throw new Error(e.detail || 'Search failed') })
        return r.json()
      })
      .then((data) => {
        setAllPrices(data.prices || [])
        setFilteredPrices(data.prices || [])
        setTriggeredAlerts(data.triggered_alerts || [])
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [q, country, currency])

  const bestPrice = filteredPrices?.find((p) => p.price != null)

  const runCompare = async () => {
    setCompareState('loading')
    setCompareData(null)
    setCompareError(null)
    try {
      const r = await fetch(apiUrl(`/api/gemini/compare?q=${encodeURIComponent(q)}&country=${country}`))
      if (!r.ok) throw new Error('Compare request failed')
      const data = await r.json()
      setCompareData(data)
      setCompareState('done')
    } catch (e) {
      setCompareError(e.message)
      setCompareState('error')
    }
  }

  const handleDetails = (item) => {
    const params = new URLSearchParams({
      q, country, currency,
      source: item.source || '',
      title: item.title || '',
      price: item.price || '',
      price_raw: item.price_raw || '',
      link: item.link || '',
      thumbnail: item.thumbnail || '',
      rating: item.rating || '',
    })
    navigate(`/product?${params.toString()}`)
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <AnimatePresence>
        {alertItem && (
          <PriceAlertModal
            query={q}
            country={country}
            currentLowestPrice={bestPrice?.price || null}
            onClose={() => setAlertItem(null)}
          />
        )}
      </AnimatePresence>

      {/* Header row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">
            Prices for <span className="gradient-text">"{q}"</span>
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">{filteredPrices?.length ?? 0} results · {country.toUpperCase()} · {currency}</p>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <ShareButton query={q} country={country} />
          <button
            onClick={runCompare}
            disabled={compareState === 'loading'}
            className="text-xs px-3 py-1.5 rounded-lg font-semibold text-purple-300 disabled:opacity-50 transition-all"
            style={{ border: '1px solid rgba(168,85,247,0.3)', background: 'rgba(168,85,247,0.08)' }}
          >
            {compareState === 'loading' ? '⟳ Comparing…' : '🔮 AI Compare'}
          </button>
          <button
            onClick={() => navigate('/')}
            className="text-xs px-3 py-1.5 rounded-lg border border-[#2d2d44] text-slate-500 hover:border-indigo-500/40 hover:text-indigo-400 hover:bg-indigo-500/10 transition-all"
          >
            ← New search
          </button>
        </div>
      </div>

      {/* Errors */}
      <AnimatePresence>
        {error && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-sm text-red-400">
            {error}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Triggered alerts */}
      {triggeredAlerts.map((alert, i) => (
        <motion.div key={i} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          className="mb-4 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-sm text-emerald-400 font-medium">
          🔔 Price alert triggered! <span className="font-bold">"{alert.query}"</span> — target: {alert.target_price}, now available at a lower price!
        </motion.div>
      ))}

      {/* Gemini comparison panel */}
      {(compareState === 'loading' || compareState === 'done' || compareState === 'error') && (
        <GeminiCompare
          data={compareData}
          loading={compareState === 'loading'}
          error={compareError}
          onClose={() => { setCompareState('idle'); setCompareData(null) }}
        />
      )}

      {/* Filter bar */}
      {allPrices?.length > 0 && (
        <FilterBar results={allPrices} onFilter={setFilteredPrices} />
      )}

      {/* Loading skeleton */}
      {loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {[1,2,3,4,5,6,7,8].map((i) => (
            <div key={i} className="border border-[#2d2d44] rounded-2xl p-4 bg-[#1a1a2e] animate-pulse">
              <div className="h-24 bg-[#16213e] rounded-xl mb-3" />
              <div className="h-3 bg-[#2d2d44] rounded w-1/3 mb-2" />
              <div className="h-4 bg-[#16213e] rounded w-5/6 mb-4" />
              <div className="h-7 bg-[#2d2d44] rounded w-1/3" />
            </div>
          ))}
        </div>
      )}

      {/* Results grid */}
      {!loading && filteredPrices !== null && (
        filteredPrices.length === 0 ? (
          <div className="p-10 rounded-2xl bg-[#1a1a2e] border border-[#2d2d44] text-center text-slate-500">
            {allPrices?.length === 0
              ? <>No prices found for <span className="text-slate-300">"{q}"</span>. Try a more specific product name or switch location.</>
              : 'No prices match your filters. Try resetting them.'}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredPrices.map((item, i) => (
              <PriceCard
                key={`${item.source}-${i}`}
                item={item}
                index={i}
                isBest={bestPrice && item === bestPrice}
                wishlist={wishlist}
                onAlertClick={setAlertItem}
                showDetails
                onDetails={() => handleDetails(item)}
              />
            ))}
          </div>
        )
      )}
    </div>
  )
}
