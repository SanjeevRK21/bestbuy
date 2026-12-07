import WishlistButton from './WishlistButton'

const SOURCE_COLORS = {
  eBay: 'bg-yellow-50 border-yellow-200',
  Amazon: 'bg-orange-50 border-orange-200',
  Walmart: 'bg-blue-50 border-blue-200',
  Flipkart: 'bg-blue-50 border-blue-300',
  Snapdeal: 'bg-red-50 border-red-200',
}

export default function PriceCard({ item, isBest, wishlist, onAlertClick }) {
  const cardColor = SOURCE_COLORS[item.source] || 'bg-white border-gray-200'
  const hasLink = item.link && item.link !== '#'

  const handleToggleWishlist = (item) => {
    wishlist.isInWishlist(item) ? wishlist.removeItem(item) : wishlist.addItem(item)
  }

  return (
    <div className={`relative flex flex-col border rounded-2xl p-4 shadow-sm hover:shadow-md transition-shadow ${cardColor} ${isBest ? 'ring-2 ring-green-500' : ''}`}>
      {isBest && (
        <span className="absolute -top-3 left-4 bg-green-500 text-white text-xs font-bold px-3 py-0.5 rounded-full">
          Best Price
        </span>
      )}

      {/* Wishlist button top-right */}
      <div className="absolute top-3 right-3">
        <WishlistButton item={item} isInWishlist={wishlist.isInWishlist} onToggle={handleToggleWishlist} />
      </div>

      {item.thumbnail && (
        <div className="flex justify-center mb-3">
          <img
            src={item.thumbnail}
            alt={item.title}
            className="h-24 object-contain rounded-lg"
            onError={(e) => { e.currentTarget.style.display = 'none' }}
          />
        </div>
      )}

      <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-1">
        {item.source}
      </p>
      <p className="text-sm font-medium text-gray-800 line-clamp-2 mb-2 flex-1 pr-6">
        {item.title}
      </p>

      <div className="flex items-end justify-between mb-3">
        <span className="text-2xl font-bold text-gray-900">
          {item.price_raw || (item.price ? `$${item.price.toFixed(2)}` : 'N/A')}
        </span>
        {item.rating && (
          <span className="flex items-center gap-1 text-sm text-amber-500 font-medium">
            ★ {item.rating}
          </span>
        )}
      </div>

      <p className="text-xs text-gray-400 mb-2">
        * Price from Google Shopping — verify on site
      </p>

      <div className="flex gap-2">
        {hasLink ? (
          <a
            href={item.link}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 text-center py-2 px-3 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition-colors"
          >
            View Deal →
          </a>
        ) : (
          <span className="flex-1 text-center py-2 px-3 bg-gray-100 text-gray-400 text-sm rounded-xl cursor-not-allowed">
            No link available
          </span>
        )}
        <button
          onClick={() => onAlertClick(item)}
          title="Set price alert"
          className="p-2 rounded-xl border border-gray-200 text-gray-400 hover:text-blue-600 hover:border-blue-300 transition-colors"
        >
          🔔
        </button>
      </div>
    </div>
  )
}
