import { useState, useEffect } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { apiUrl } from '../api'
import { useWishlist } from '../hooks/useWishlist'
import WishlistButton from '../components/WishlistButton'
import PriceHistory from '../components/PriceHistory'
import RedditReviews from '../components/RedditReviews'
import VerdictSummary from '../components/VerdictSummary'
import PriceAlertModal from '../components/PriceAlertModal'
import GeminiResearch from '../components/GeminiResearch'
import GeminiChat from '../components/GeminiChat'

const SOURCE_BADGE = {
  eBay: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
  Amazon: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
  Walmart: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  Flipkart: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
  Snapdeal: 'bg-red-500/10 text-red-400 border-red-500/20',
}

export default function ProductPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const wishlist = useWishlist()

  const q = searchParams.get('q') || ''
  const country = searchParams.get('country') || 'in'
  const source = searchParams.get('source') || ''
  const title = searchParams.get('title') || ''
  const price = parseFloat(searchParams.get('price') || '0') || null
  const price_raw = searchParams.get('price_raw') || ''
  const link = searchParams.get('link') || ''
  const thumbnail = searchParams.get('thumbnail') || ''
  const rating = parseFloat(searchParams.get('rating') || '0') || null

  const item = { source, title, price, price_raw, link, thumbnail, rating }

  const [reddit, setReddit] = useState(null)
  const [redditLoading, setRedditLoading] = useState(true)
  const [verdict, setVerdict] = useState(null)
  const [showAlert, setShowAlert] = useState(false)

  useEffect(() => {
    if (!q) return
    setRedditLoading(true)
    fetch(apiUrl(`/api/reddit?q=${encodeURIComponent(q)}`))
      .then((r) => r.json())
      .then((d) => {
        setReddit(d)
        // Now fetch verdict with posts
        const posts = d.posts || []
        return fetch(apiUrl(`/api/verdict?q=${encodeURIComponent(q)}`), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ posts }),
        })
      })
      .then((r) => r.json())
      .then((d) => setVerdict(d.verdict && Object.keys(d.verdict).length > 0 ? d.verdict : null))
      .catch(() => {})
      .finally(() => setRedditLoading(false))
  }, [q])

  const badgeClass = SOURCE_BADGE[source] || 'bg-slate-500/10 text-slate-400 border-slate-500/20'
  const hasLink = link && link !== '#'

  const handleToggleWishlist = () => {
    wishlist.isInWishlist(item) ? wishlist.removeItem(item) : wishlist.addItem(item)
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <AnimatePresence>
        {showAlert && (
          <PriceAlertModal
            query={q}
            country={country}
            currentLowestPrice={price}
            onClose={() => setShowAlert(false)}
          />
        )}
      </AnimatePresence>

      {/* Back button */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-indigo-400 transition-colors mb-6"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
        Back to results
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: product info */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
          className="lg:col-span-1"
        >
          <div className="bg-[#1a1a2e] border border-[#2d2d44] rounded-2xl p-6 sticky top-24">
            {thumbnail && (
              <div className="bg-[#16213e] rounded-xl p-4 mb-4 flex justify-center">
                <img
                  src={thumbnail}
                  alt={title}
                  className="max-h-48 object-contain"
                  onError={(e) => { e.currentTarget.parentElement.style.display = 'none' }}
                />
              </div>
            )}

            <span className={`inline-block text-xs font-semibold px-2.5 py-0.5 rounded-full border mb-3 ${badgeClass}`}>
              {source}
            </span>

            <h1 className="text-lg font-bold text-slate-100 leading-snug mb-4">{title}</h1>

            <div className="flex items-end justify-between mb-4">
              <span className="text-3xl font-extrabold gradient-text">
                {price_raw || (price ? `$${price.toFixed(2)}` : 'N/A')}
              </span>
              {rating && (
                <span className="text-sm text-amber-400 font-medium">★ {rating}</span>
              )}
            </div>

            <p className="text-xs text-slate-600 mb-4">* Price from Google Shopping — verify on site</p>

            <div className="flex gap-2">
              {hasLink ? (
                <a
                  href={link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 text-center py-2.5 px-4 rounded-xl text-sm font-semibold text-white
                    bg-gradient-to-r from-indigo-500 to-violet-500 hover:from-indigo-400 hover:to-violet-400
                    transition-all shadow-md hover:shadow-glow-indigo"
                >
                  View Deal →
                </a>
              ) : (
                <span className="flex-1 text-center py-2.5 px-4 bg-[#16213e] text-slate-600 text-sm rounded-xl cursor-not-allowed border border-[#2d2d44]">
                  No link
                </span>
              )}
              <WishlistButton item={item} isInWishlist={wishlist.isInWishlist} onToggle={handleToggleWishlist} />
              <button
                onClick={() => setShowAlert(true)}
                className="p-2.5 rounded-xl border border-[#2d2d44] text-slate-500 hover:text-indigo-400 hover:border-indigo-500/40 hover:bg-indigo-500/10 transition-all"
              >
                🔔
              </button>
            </div>
          </div>
        </motion.div>

        {/* Right: history + reddit + verdict */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="lg:col-span-2 space-y-0"
        >
          <PriceHistory query={q} country={country} />
          <VerdictSummary verdict={verdict} loading={redditLoading} />
          <GeminiResearch query={q} country={country} />
          <GeminiChat query={q} country={country} item={item} verdict={verdict} />
          <RedditReviews data={reddit} loading={redditLoading} />
        </motion.div>
      </div>
    </div>
  )
}
