export default function WishlistButton({ item, isInWishlist, onToggle }) {
  const saved = isInWishlist(item)
  return (
    <button
      onClick={(e) => { e.stopPropagation(); onToggle(item) }}
      title={saved ? 'Remove from wishlist' : 'Save to wishlist'}
      className={`p-1.5 rounded-full transition-colors ${saved ? 'text-red-500 bg-red-50' : 'text-gray-300 hover:text-red-400 hover:bg-red-50'}`}
    >
      <svg className="w-4 h-4" fill={saved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
      </svg>
    </button>
  )
}
