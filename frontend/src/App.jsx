import { useState, useEffect } from 'react'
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

  // Auto-search from URL params on mount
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
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-gray-50">
      {/* Wishlist panel */}
      {showWishlist && (
        <WishlistPanel
          items={wishlist.items}
          onRemove={wishlist.removeItem}
          onClose={() => setShowWishlist(false)}
        />
      )}

      {/* Price alert modal */}
      {alertItem && (
        <PriceAlertModal
          query={query}
          country={country}
          currentLowestPrice={bestPrice?.price || null}
          onClose={() => setAlertItem(null)}
        />
      )}

      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 py-5 flex flex-col items-center gap-4">
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-2">
              <span className="text-3xl">🛒</span>
              <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Best Shopping</h1>
            </div>
            <button
              onClick={() => setShowWishlist(true)}
              className="relative p-2 rounded-xl border border-gray-200 text-gray-500 hover:bg-gray-50 transition-colors"
              title="Wishlist"
            >
              <svg className="w-5 h-5" fill={wishlist.items.length > 0 ? '#ef4444' : 'none'} stroke={wishlist.items.length > 0 ? '#ef4444' : 'currentColor'} strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
              {wishlist.items.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-4 h-4 rounded-full flex items-center justify-center font-bold">
                  {wishlist.items.length}
                </span>
              )}
            </button>
          </div>
          <p className="text-sm text-gray-500">Compare prices across stores · Reddit community reviews</p>
          <SearchBar onSearch={handleSearch} loading={loading} />
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        {/* Error */}
        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Triggered alerts banner */}
        {triggeredAlerts.map((alert, i) => (
          <div key={i} className="mb-4 p-4 rounded-xl bg-green-50 border border-green-200 text-sm text-green-800 font-medium">
            🔔 Price alert triggered! <span className="font-bold">"{alert.query}"</span> — target: {alert.target_price}, now available at a lower price!
          </div>
        ))}

        {/* Price results */}
        {allPrices !== null && (
          <section>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-xl font-bold text-gray-800">
                Prices for <span className="text-blue-600">"{query}"</span>
              </h2>
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-400">{filteredPrices?.length ?? 0} results</span>
                {query && <ShareButton query={query} country={country} />}
              </div>
            </div>

            {allPrices.length > 0 && (
              <FilterBar results={allPrices} onFilter={setFilteredPrices} />
            )}

            {filteredPrices?.length === 0 ? (
              <div className="p-6 rounded-xl bg-white border border-gray-200 text-center text-gray-500">
                No prices match your filters. Try adjusting them.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredPrices?.map((item, i) => (
                  <PriceCard
                    key={`${item.source}-${i}`}
                    item={item}
                    isBest={bestPrice && item === bestPrice}
                    wishlist={wishlist}
                    onAlertClick={(item) => setAlertItem(item)}
                  />
                ))}
              </div>
            )}

            {/* Price history chart */}
            <PriceHistory query={query} country={country} />
          </section>
        )}

        {/* Skeleton while loading */}
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="border border-gray-200 rounded-2xl p-4 bg-white animate-pulse">
                <div className="h-24 bg-gray-100 rounded-lg mb-3" />
                <div className="h-3 bg-gray-200 rounded w-1/3 mb-2" />
                <div className="h-4 bg-gray-100 rounded w-5/6 mb-4" />
                <div className="h-7 bg-gray-200 rounded w-1/3" />
              </div>
            ))}
          </div>
        )}

        {/* AI Verdict — always show after a search */}
        {(allPrices !== null || loading) && (
          <VerdictSummary verdict={verdict} loading={loading} />
        )}

        {/* Reddit reviews */}
        <RedditReviews data={reddit} loading={loading} />

        {/* Landing state */}
        {!loading && allPrices === null && (
          <div className="mt-20 text-center text-gray-400">
            <p className="text-6xl mb-4">🔍</p>
            <p className="text-lg font-medium">Search for any product to compare prices</p>
            <p className="text-sm mt-1">We'll check Google Shopping, eBay, and Reddit for you</p>
          </div>
        )}
      </main>
    </div>
  )
}
