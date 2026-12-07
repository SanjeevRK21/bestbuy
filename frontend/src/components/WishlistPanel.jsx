export default function WishlistPanel({ items, onRemove, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/30" onClick={onClose} />
      <div className="relative w-80 max-w-full bg-white shadow-2xl flex flex-col h-full">
        <div className="flex items-center justify-between px-4 py-4 border-b border-gray-100">
          <h2 className="font-bold text-gray-800">❤️ Wishlist ({items.length})</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none">×</button>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {items.length === 0 && (
            <p className="text-sm text-gray-400 text-center mt-10">No saved items yet.</p>
          )}
          {items.map((item, i) => (
            <div key={i} className="border border-gray-100 rounded-xl p-3 bg-gray-50 flex gap-3">
              {item.thumbnail && (
                <img src={item.thumbnail} alt={item.title} className="w-12 h-12 object-contain rounded-lg flex-shrink-0"
                  onError={(e) => { e.currentTarget.style.display = 'none' }} />
              )}
              <div className="flex-1 min-w-0">
                <p className="text-xs text-gray-500 font-semibold uppercase">{item.source}</p>
                <p className="text-xs text-gray-800 font-medium line-clamp-2 mb-1">{item.title}</p>
                <p className="text-sm font-bold text-gray-900">{item.price_raw || `$${item.price?.toFixed(2)}`}</p>
              </div>
              <div className="flex flex-col gap-1 flex-shrink-0">
                {item.link && item.link !== '#' && (
                  <a href={item.link} target="_blank" rel="noopener noreferrer"
                    className="text-xs text-blue-600 hover:underline">View →</a>
                )}
                <button onClick={() => onRemove(item)}
                  className="text-xs text-red-400 hover:text-red-600">Remove</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
