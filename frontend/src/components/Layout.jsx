import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useWishlist } from '../hooks/useWishlist'

export default function Layout({ children }) {
  const wishlist = useWishlist()
  const navigate = useNavigate()
  const location = useLocation()
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchVal, setSearchVal] = useState('')

  const handleQuickSearch = (e) => {
    e.preventDefault()
    if (!searchVal.trim()) return
    navigate(`/results?q=${encodeURIComponent(searchVal.trim())}&country=in&currency=USD`)
    setSearchVal('')
    setSearchOpen(false)
  }

  const navLink = (to, label) => (
    <Link
      to={to}
      className={`text-sm font-medium transition-colors px-3 py-1.5 rounded-lg ${
        location.pathname === to
          ? 'text-indigo-400 bg-indigo-500/10'
          : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
      }`}
    >
      {label}
    </Link>
  )

  return (
    <div className="min-h-screen bg-[#0f0f1a] flex flex-col">
      {/* Navbar */}
      <header className="glass border-b border-[#2d2d44] sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 flex-shrink-0">
            <motion.img
              src="/shopnex-icon.png"
              alt="ShopNex"
              className="h-10 w-auto drop-shadow-[0_0_12px_rgba(139,92,246,0.8)]"
              animate={{ y: [0, -5, 0], rotateY: [0, 15, 0, -15, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
              whileHover={{ scale: 1.15, rotateY: 25, transition: { duration: 0.3 } }}
            />
            <img src="/shopnex-logo.png" alt="ShopNex" className="h-8 w-auto hidden sm:block" />
          </Link>

          {/* Nav links */}
          <nav className="flex items-center gap-1">
            {navLink('/', 'Home')}
            <Link
              to="/wishlist"
              className={`relative text-sm font-medium px-3 py-1.5 rounded-lg transition-colors ${
                location.pathname === '/wishlist'
                  ? 'text-indigo-400 bg-indigo-500/10'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
              }`}
            >
              Wishlist
              {wishlist.items.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-gradient-to-r from-indigo-500 to-violet-500 text-white text-xs w-4 h-4 rounded-full flex items-center justify-center font-bold leading-none">
                  {wishlist.items.length}
                </span>
              )}
            </Link>
            {navLink('/alerts', 'Alerts')}

            {/* Quick search toggle */}
            <button
              onClick={() => setSearchOpen((v) => !v)}
              className="p-2 rounded-lg text-slate-400 hover:text-indigo-400 hover:bg-indigo-500/10 transition-all"
              title="Quick search"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </button>
          </nav>
        </div>

        {/* Inline quick search bar */}
        <AnimatePresence>
          {searchOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden border-t border-[#2d2d44]"
            >
              <form onSubmit={handleQuickSearch} className="max-w-6xl mx-auto px-4 py-3 flex gap-2">
                <input
                  autoFocus
                  type="text"
                  value={searchVal}
                  onChange={(e) => setSearchVal(e.target.value)}
                  placeholder="Search for a product…"
                  className="flex-1 px-4 py-2 rounded-xl bg-[#16213e] border border-[#2d2d44] text-slate-200 text-sm placeholder-slate-600
                    focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50"
                />
                <button type="submit"
                  className="px-5 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-500 to-violet-500 hover:from-indigo-400 hover:to-violet-400 transition-all">
                  Go
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Page content */}
      <main className="flex-1">
        {children}
      </main>

      {/* Footer */}
      <footer className="border-t border-[#2d2d44] py-6 mt-8">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <motion.img
              src="/shopnex-icon.png"
              alt="ShopNex"
              className="h-6 w-auto drop-shadow-[0_0_8px_rgba(139,92,246,0.7)]"
              animate={{ y: [0, -3, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            />
            <img src="/shopnex-logo.png" alt="ShopNex" className="h-5 w-auto" />
          </div>
          <span>Compare prices · Reddit reviews · AI verdict</span>
        </div>
      </footer>
    </div>
  )
}
