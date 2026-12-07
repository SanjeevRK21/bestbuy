import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useWishlist } from '../hooks/useWishlist'
import WishlistButton from '../components/WishlistButton'

const SOURCE_BADGE = {
  eBay: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
  Amazon: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
  Walmart: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  Flipkart: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
  Snapdeal: 'bg-red-500/10 text-red-400 border-red-500/20',
}

export default function WishlistPage() {
  const wishlist = useWishlist()
  const navigate = useNavigate()

  if (wishlist.items.length === 0) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-24 text-center">
        <div className="text-6xl mb-4">🤍</div>
        <h2 className="text-xl font-bold text-slate-200 mb-2">Your wishlist is empty</h2>
        <p className="text-sm text-slate-500 mb-6">Save products from search results to compare later.</p>
        <Link to="/"
          className="inline-block px-6 py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-500 to-violet-500 hover:from-indigo-400 hover:to-violet-400 transition-all">
          Start searching
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-100">
          Wishlist <span className="text-slate-500 text-lg font-normal">({wishlist.items.length} items)</span>
        </h1>
        <button
          onClick={() => { if (confirm('Clear all wishlist items?')) wishlist.items.forEach(wishlist.removeItem) }}
          className="text-xs px-3 py-1.5 rounded-lg border border-[#2d2d44] text-slate-600 hover:border-red-500/40 hover:text-red-400 hover:bg-red-500/10 transition-all"
        >
          Clear all
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {wishlist.items.map((item, i) => {
          const badgeClass = SOURCE_BADGE[item.source] || 'bg-slate-500/10 text-slate-400 border-slate-500/20'
          const hasLink = item.link && item.link !== '#'
          return (
            <motion.div
              key={`${item.source}-${item.link}-${i}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="relative flex flex-col bg-[#1a1a2e] border border-[#2d2d44] rounded-2xl p-4 hover:border-indigo-500/40 hover:shadow-[0_0_24px_rgba(99,102,241,0.15)] transition-all duration-300"
            >
              <div className="absolute top-3 right-3">
                <WishlistButton item={item} isInWishlist={wishlist.isInWishlist} onToggle={(i) => wishlist.removeItem(i)} />
              </div>

              {item.thumbnail && (
                <div className="flex justify-center mb-3 bg-[#16213e] rounded-xl p-3">
                  <img src={item.thumbnail} alt={item.title} className="h-20 object-contain"
                    onError={(e) => { e.currentTarget.parentElement.style.display = 'none' }} />
                </div>
              )}

              <span className={`self-start text-xs font-semibold px-2 py-0.5 rounded-full border mb-2 ${badgeClass}`}>
                {item.source}
              </span>
              <p className="text-sm font-medium text-slate-200 line-clamp-2 mb-3 flex-1 pr-6 leading-snug">{item.title}</p>

              <div className="flex items-end justify-between mb-3">
                <span className="text-2xl font-bold text-slate-100">
                  {item.price_raw || (item.price ? `$${item.price.toFixed(2)}` : 'N/A')}
                </span>
                {item.rating && <span className="text-sm text-amber-400">★ {item.rating}</span>}
              </div>

              <div className="flex gap-2">
                {hasLink ? (
                  <a href={item.link} target="_blank" rel="noopener noreferrer"
                    className="flex-1 text-center py-2 px-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-500 to-violet-500 hover:from-indigo-400 hover:to-violet-400 transition-all">
                    View Deal →
                  </a>
                ) : (
                  <span className="flex-1 text-center py-2 px-3 bg-[#16213e] text-slate-600 text-sm rounded-xl border border-[#2d2d44] cursor-not-allowed">
                    No link
                  </span>
                )}
                <button
                  onClick={() => navigate(`/product?source=${item.source}&title=${encodeURIComponent(item.title)}&price=${item.price || ''}&price_raw=${encodeURIComponent(item.price_raw || '')}&link=${encodeURIComponent(item.link || '')}&thumbnail=${encodeURIComponent(item.thumbnail || '')}&q=${encodeURIComponent(item.title)}&country=in&currency=USD`)}
                  className="p-2 rounded-xl border border-[#2d2d44] text-slate-500 hover:text-indigo-400 hover:border-indigo-500/40 hover:bg-indigo-500/10 transition-all text-xs"
                >
                  Details
                </button>
              </div>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
