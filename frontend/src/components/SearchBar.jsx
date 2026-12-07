import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { apiUrl } from '../api'

const COUNTRIES = [
  { code: 'us', label: '🇺🇸 USA' },
  { code: 'in', label: '🇮🇳 India' },
  { code: 'gb', label: '🇬🇧 UK' },
  { code: 'au', label: '🇦🇺 Australia' },
  { code: 'ca', label: '🇨🇦 Canada' },
  { code: 'de', label: '🇩🇪 Germany' },
  { code: 'ae', label: '🇦🇪 UAE' },
  { code: 'sg', label: '🇸🇬 Singapore' },
]

const CURRENCIES = ['USD', 'INR', 'GBP', 'EUR', 'AUD', 'CAD', 'AED', 'SGD']

export default function SearchBar({ onSearch, loading, initialQuery = '', initialCountry = 'in' }) {
  const [query, setQuery] = useState(initialQuery)
  const [country, setCountry] = useState(initialCountry)
  const [currency, setCurrency] = useState('USD')
  const [suggestions, setSuggestions] = useState([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const debounceRef = useRef(null)
  const wrapperRef = useRef(null)

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    if (!query.trim() || query.length < 2) { setSuggestions([]); return }
    debounceRef.current = setTimeout(async () => {
      try {
        const res = await fetch(apiUrl(`/api/suggestions?q=${encodeURIComponent(query)}`))
        const data = await res.json()
        setSuggestions(data.suggestions || [])
        setShowSuggestions(true)
        setActiveIndex(-1)
      } catch { setSuggestions([]) }
    }, 300)
    return () => clearTimeout(debounceRef.current)
  }, [query])

  useEffect(() => {
    const handler = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) setShowSuggestions(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleSubmit = (e) => {
    e?.preventDefault()
    if (query.trim()) { setShowSuggestions(false); onSearch(query.trim(), country, currency) }
  }

  const handleSuggestionClick = (s) => {
    setQuery(s); setShowSuggestions(false); onSearch(s, country, currency)
  }

  const handleKeyDown = (e) => {
    if (!showSuggestions || !suggestions.length) return
    if (e.key === 'ArrowDown') { e.preventDefault(); setActiveIndex((i) => Math.min(i + 1, suggestions.length - 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActiveIndex((i) => Math.max(i - 1, -1)) }
    else if (e.key === 'Enter' && activeIndex >= 0) { e.preventDefault(); handleSuggestionClick(suggestions[activeIndex]) }
    else if (e.key === 'Escape') setShowSuggestions(false)
  }

  return (
    <div className="w-full max-w-2xl space-y-3">
      <div ref={wrapperRef} className="relative flex gap-2 w-full">
        <div className="relative flex-1">
          <input
            type="text"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setShowSuggestions(true) }}
            onKeyDown={handleKeyDown}
            onFocus={() => suggestions.length && setShowSuggestions(true)}
            placeholder="Search for a product… e.g. iPhone 17"
            className="input-dark w-full px-4 py-3 text-base"
            disabled={loading}
            autoComplete="off"
          />

          <AnimatePresence>
            {showSuggestions && suggestions.length > 0 && (
              <motion.ul
                initial={{ opacity: 0, y: -6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.98 }}
                transition={{ duration: 0.15 }}
                className="absolute z-50 top-full left-0 right-0 mt-1.5 bg-[#1a1a2e] border border-[#2d2d44] rounded-xl shadow-2xl overflow-hidden"
              >
                {suggestions.map((s, i) => (
                  <li
                    key={s}
                    onMouseDown={() => handleSuggestionClick(s)}
                    className={`flex items-center gap-2 px-4 py-2.5 cursor-pointer text-sm transition-colors ${
                      i === activeIndex
                        ? 'bg-indigo-500/20 text-indigo-300'
                        : 'text-slate-300 hover:bg-[#16213e]'
                    }`}
                  >
                    <svg className="w-3.5 h-3.5 text-slate-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                    {s}
                  </li>
                ))}
              </motion.ul>
            )}
          </AnimatePresence>
        </div>

        <button
          type="button"
          onClick={handleSubmit}
          disabled={loading || !query.trim()}
          className="btn-gradient px-6 py-3 rounded-xl shadow-glow-indigo"
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
              </svg>
              Searching
            </span>
          ) : 'Search'}
        </button>
      </div>

      <div className="flex flex-wrap gap-y-2 gap-x-3 items-center">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-xs text-slate-600 font-medium">Location:</span>
          {COUNTRIES.map((c) => (
            <button
              key={c.code}
              onClick={() => setCountry(c.code)}
              className={`text-xs px-3 py-1 rounded-full border transition-all duration-150 ${
                country === c.code
                  ? 'bg-gradient-to-r from-indigo-500 to-violet-500 text-white border-transparent shadow-glow-indigo'
                  : 'bg-transparent text-slate-400 border-[#2d2d44] hover:border-indigo-500/50 hover:text-slate-200'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-xs text-slate-600 font-medium">Currency:</span>
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className="text-xs bg-[#16213e] border border-[#2d2d44] text-slate-300 rounded-full px-2.5 py-1
              focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
          >
            {CURRENCIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>
    </div>
  )
}
