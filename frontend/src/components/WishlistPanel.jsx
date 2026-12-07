import { motion } from 'framer-motion'

export default function WishlistPanel({ items, onRemove, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      <motion.div
        initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 28, stiffness: 280 }}
        className="relative w-80 max-w-full bg-[#1a1a2e] border-l border-[#2d2d44] shadow-2xl flex flex-col h-full"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#2d2d44]">
          <h2 className="font-bold text-slate-200 flex items-center gap-2">
            <span className="text-red-400">❤️</span> Wishlist
            <span className="text-xs bg-indigo-500/20 text-indigo-400 px-2 py-0.5 rounded-full border border-indigo-500/30">
              {items.length}
            </span>
          </h2>
          <button
            onClick={onClose}
            className="text-slate-500 hover:text-slate-200 w-7 h-7 rounded-lg hover:bg-[#2d2d44] transition-all flex items-center justify-center text-xl"
          >×</button>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {items.length === 0 && (
            <div className="text-center mt-16">
              <p className="text-3xl mb-3">🤍</p>
              <p className="text-sm text-slate-500">No saved items yet.</p>
              <p className="text-xs text-slate-600 mt-1">Tap the heart on any product to save it.</p>
            </div>
          )}
          {items.map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="border border-[#2d2d44] rounded-xl p-3 bg-[#16213e] flex gap-3 hover:border-indigo-500/30 transition-all"
            >
              {item.thumbnail && (
                <img src={item.thumbnail} alt={item.title}
                  className="w-12 h-12 object-contain rounded-lg flex-shrink-0 bg-[#1a1a2e]"
                  onError={(e) => { e.currentTarget.style.display = 'none' }} />
              )}
              <div className="flex-1 min-w-0">
                <p className="text-xs text-indigo-400 font-semibold uppercase tracking-wide">{item.source}</p>
                <p className="text-xs text-slate-300 font-medium line-clamp-2 mb-1">{item.title}</p>
                <p className="text-sm font-bold gradient-text">{item.price_raw || `$${item.price?.toFixed(2)}`}</p>
              </div>
              <div className="flex flex-col gap-1 flex-shrink-0">
                {item.link && item.link !== '#' && (
                  <a href={item.link} target="_blank" rel="noopener noreferrer"
                    className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors">View →</a>
                )}
                <button onClick={() => onRemove(item)}
                  className="text-xs text-red-500/60 hover:text-red-400 transition-colors">Remove</button>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  )
}
