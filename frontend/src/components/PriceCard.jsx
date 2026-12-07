import { motion } from 'framer-motion'
import WishlistButton from './WishlistButton'

const SOURCE_BADGE = {
  eBay: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
  Amazon: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
  Walmart: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  Flipkart: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
  Snapdeal: 'bg-red-500/10 text-red-400 border-red-500/20',
  'Best Buy': 'bg-blue-400/10 text-blue-300 border-blue-400/20',
}

export default function PriceCard({ item, isBest, wishlist, onAlertClick, index = 0, showDetails = false, onDetails }) {
  const badgeClass = SOURCE_BADGE[item.source] || 'bg-slate-500/10 text-slate-400 border-slate-500/20'
  const hasLink = item.link && item.link !== '#'

  const handleToggleWishlist = (item) => {
    wishlist.isInWishlist(item) ? wishlist.removeItem(item) : wishlist.addItem(item)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.05, ease: 'easeOut' }}
      className={`relative flex flex-col bg-[#1a1a2e] border rounded-2xl p-4
        hover:border-indigo-500/40 hover:shadow-[0_0_24px_rgba(99,102,241,0.15)]
        transition-all duration-300 group
        ${isBest ? 'border-emerald-500/50 shadow-[0_0_20px_rgba(16,185,129,0.15)]' : 'border-[#2d2d44]'}
      `}
    >
      {isBest && (
        <span className="absolute -top-3 left-4 bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-xs font-bold px-3 py-0.5 rounded-full shadow-lg">
          ✦ Best Price
        </span>
      )}

      <div className="absolute top-3 right-3">
        <WishlistButton item={item} isInWishlist={wishlist.isInWishlist} onToggle={handleToggleWishlist} />
      </div>

      {item.thumbnail && (
        <div className="flex justify-center mb-3 bg-[#16213e] rounded-xl p-3">
          <img
            src={item.thumbnail}
            alt={item.title}
            className="h-20 object-contain"
            onError={(e) => { e.currentTarget.parentElement.style.display = 'none' }}
          />
        </div>
      )}

      <span className={`self-start text-xs font-semibold px-2 py-0.5 rounded-full border mb-2 ${badgeClass}`}>
        {item.source}
      </span>

      <p className="text-sm font-medium text-slate-200 line-clamp-2 mb-3 flex-1 pr-6 leading-snug">
        {item.title}
      </p>

      <div className="flex items-end justify-between mb-1">
        <span className={`text-2xl font-bold ${isBest ? 'gradient-text' : 'text-slate-100'}`}>
          {item.price_raw || (item.price ? `$${item.price.toFixed(2)}` : 'N/A')}
        </span>
        {item.rating && (
          <span className="flex items-center gap-0.5 text-sm text-amber-400 font-medium">
            ★ {item.rating}
          </span>
        )}
      </div>

      <p className="text-xs text-slate-600 mb-3">* Verify price on site</p>

      <div className="flex gap-2">
        {hasLink ? (
          <a
            href={item.link}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 text-center py-2 px-3 rounded-xl text-sm font-semibold
              bg-gradient-to-r from-indigo-500 to-violet-500
              hover:from-indigo-400 hover:to-violet-400
              text-white transition-all duration-200 shadow-md hover:shadow-glow-indigo"
          >
            View Deal →
          </a>
        ) : (
          <span className="flex-1 text-center py-2 px-3 bg-[#16213e] text-slate-600 text-sm rounded-xl cursor-not-allowed border border-[#2d2d44]">
            No link
          </span>
        )}
        {showDetails && onDetails && (
          <button
            onClick={onDetails}
            title="View details"
            className="px-3 py-2 rounded-xl border border-[#2d2d44] text-slate-400 text-xs font-medium
              hover:text-indigo-400 hover:border-indigo-500/40 hover:bg-indigo-500/10 transition-all"
          >
            Details
          </button>
        )}
        <button
          onClick={() => onAlertClick(item)}
          title="Set price alert"
          className="p-2 rounded-xl border border-[#2d2d44] text-slate-500
            hover:text-indigo-400 hover:border-indigo-500/40 hover:bg-indigo-500/10 transition-all"
        >
          🔔
        </button>
      </div>
    </motion.div>
  )
}
