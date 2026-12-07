import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { apiUrl } from './api'
import SearchBar from './components/SearchBar'
import PriceCard from './components/PriceCard'
import FilterBar from './components/FilterBar'
import RedditReviews from './components/RedditReviews'
import PriceHistory from './components/PriceHistory'
import VerdictSummary from './components/VerdictSummary'
import WishlistPanel from './components/WishlistPanel'
import ShareButton from './components/ShareButton'
import PriceAlertModal from './components/PriceAlertModal'
import { useWishlist } from './hooks/useWishlist'

export default function App() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [query, setQuery] = useState('')
  const [country, setCountry] = useState('in')
  const [allPrices, setAllPrices] = useState(null)
  const [filteredPrices, setFilteredPrices] = useState(null)
  const [reddit, setReddit] = useState(null)
  const [verdict, setVerdict] = useState(null)
  const [triggeredAlerts, setTriggeredAlerts] = useState([])
  const [showWishlist, setShowWishlist] = useState(false)
  const [alertItem, setAlertItem] = useState(null)

  const wishlist = useWishlist()

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const q = params.get('q')
    const c = params.get('country') || 'in'
    if (q) handleSearch(q, c, 'USD')
  }, [])

  const handleSearch = async (q, c = 'in', currency = 'USD') => {
    setLoading(true)
    setError(null)
    setQuery(q)
    setCountry(c)
    setAllPrices(null)
    setFilteredPrices(null)
    setReddit(null)
    setVerdict(null)
    setTriggeredAlerts([])

    try {
      const res = await fetch(
        apiUrl(`/api/search?q=${encodeURIComponent(q)}&country=${c}&currency=${currency}`)
      )
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.detail || 'Search failed')
      }
      const data = await res.json()
      setAllPrices(data.prices || [])
      setFilteredPrices(data.prices || [])
      setReddit(data.reddit || null)
      setVerdict(data.verdict || null)
      setTriggeredAlerts(data.triggered_alerts || [])
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  const bestPrice = filteredPrices?.find((p) => p.price != null)

  return (
    <div className="min-h-screen bg-[#0f0f1a]">
      <AnimatePresence>
        {showWishlist && (
          <WishlistPanel
            items={wishlist.items}
            onRemove={wishlist.removeItem}
            onClose={() => setShowWishlist(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {alertItem && (
          <PriceAlertModal
            query={query}
            country={country}
            currentLowestPrice={bestPrice?.price || null}
            onClose={() => setAlertItem(null)}
          />
        )}
      </AnimatePresence>

      {/* Header */}
      <header className="glass border-b border-[#2d2d44] sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-4 py-4 flex flex-col items-center gap-4">
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-lg shadow-glow-indigo">
                🛒
              </div>
              <div>
                <h1 className="text-xl font-bold gradient-text leading-none">Best Shopping</h1>
                <p className="text-xs text-slate-500 mt-0.5">Compare · Review · Save</p>
              </div>
            </div>
            <button
              onClick={() => setShowWishlist(true)}
              className="relative p-2.5 rounded-xl border border-[#2d2d44] text-slate-400 hover:border-indigo-500/50 hover:text-indigo-400 hover:bg-indigo-500/10 transition-all"
              title="Wishlist"
            >
              <svg className="w-5 h-5" fill={wishlist.items.length > 0 ? '#ef4444' : 'none'} stroke={wishlist.items.length > 0 ? '#ef4444' : 'currentColor'} strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
              {wishlist.items.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-gradient-to-r from-indigo-500 to-violet-500 text-white text-xs w-4 h-4 rounded-full flex items-center justify-center font-bold">
                  {wishlist.items.length}
                </span>
              )}
            </button>
          </div>
          <SearchBar onSearch={handleSearch} loading={loading} />
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-sm text-red-400"
            >
              {error}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Triggered alerts */}
        {triggeredAlerts.map((alert, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
            className="mb-4 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-sm text-emerald-400 font-medium"
          >
            🔔 Price alert triggered! <span className="font-bold">"{alert.query}"</span> — target: {alert.target_price}, now available at a lower price!
          </motion.div>
        ))}

        {/* Price results */}
        {allPrices !== null && (
          <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-slate-100">
                Prices for <span className="gradient-text">"{query}"</span>
              </h2>
              <div className="flex items-center gap-2">
                <span className="text-sm text-slate-500">{filteredPrices?.length ?? 0} results</span>
                {query && <ShareButton query={query} country={country} />}
              </div>
            </div>

            {allPrices.length > 0 && (
              <FilterBar results={allPrices} onFilter={setFilteredPrices} />
            )}

            {filteredPrices?.length === 0 ? (
              <div className="p-6 rounded-2xl bg-[#1a1a2e] border border-[#2d2d44] text-center text-slate-500">
                No prices match your filters. Try adjusting them.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredPrices?.map((item, i) => (
                  <PriceCard
                    key={`${item.source}-${i}`}
                    item={item}
                    index={i}
                    isBest={bestPrice && item === bestPrice}
                    wishlist={wishlist}
                    onAlertClick={(item) => setAlertItem(item)}
                  />
                ))}
              </div>
            )}

            <PriceHistory query={query} country={country} />
          </motion.section>
        )}

        {/* Skeleton */}
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="border border-[#2d2d44] rounded-2xl p-4 bg-[#1a1a2e] animate-pulse">
                <div className="h-24 bg-[#16213e] rounded-xl mb-3" />
                <div className="h-3 bg-[#2d2d44] rounded w-1/3 mb-2" />
                <div className="h-4 bg-[#16213e] rounded w-5/6 mb-4" />
                <div className="h-7 bg-[#2d2d44] rounded w-1/3" />
              </div>
            ))}
          </div>
        )}

        {(allPrices !== null || loading) && (
          <VerdictSummary verdict={verdict} loading={loading} />
        )}

        <RedditReviews data={reddit} loading={loading} />

        {/* Landing */}
        {!loading && allPrices === null && (
          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="mt-24 text-center"
          >
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-violet-500/20 border border-indigo-500/30 text-4xl mb-6 shadow-glow-indigo">
              🔍
            </div>
            <p className="text-xl font-bold text-slate-200 mb-2">Find the best price instantly</p>
            <p className="text-sm text-slate-500">Search any product — we'll compare Google Shopping, eBay, and Reddit for you</p>
            <div className="flex justify-center gap-6 mt-8 text-xs text-slate-600">
              <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />Price comparison</span>
              <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-violet-500" />Reddit reviews</span>
              <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-cyan-500" />AI verdict</span>
            </div>
          </motion.div>
        )}
      </main>
    </div>
  )
}
