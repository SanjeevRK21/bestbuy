import { useState, useEffect, useMemo } from 'react'

const SORT_OPTIONS = [
  { value: 'price_asc', label: 'Price: Low → High' },
  { value: 'price_desc', label: 'Price: High → Low' },
  { value: 'rating', label: 'Best Rating' },
  { value: 'store', label: 'Store Name' },
]

export default function FilterBar({ results, onFilter }) {
  const sources = useMemo(() => [...new Set(results.map((r) => r.source))].sort(), [results])
  const maxP = useMemo(() => Math.ceil(Math.max(...results.map((r) => r.price || 0))), [results])

  const [sort, setSort] = useState('price_asc')
  const [disabledSources, setDisabledSources] = useState(() => new Set())
  const [maxPrice, setMaxPrice] = useState(maxP)

  useEffect(() => { setMaxPrice(maxP) }, [maxP])

  useEffect(() => {
    // Only filter out sources the user explicitly disabled
    let filtered = results.filter((r) => !disabledSources.has(r.source))
    filtered = filtered.filter((r) => !r.price || r.price <= maxPrice)
    filtered = [...filtered].sort((a, b) => {
      if (sort === 'price_asc') return (a.price || Infinity) - (b.price || Infinity)
      if (sort === 'price_desc') return (b.price || 0) - (a.price || 0)
      if (sort === 'rating') return (b.rating || 0) - (a.rating || 0)
      if (sort === 'store') return a.source.localeCompare(b.source)
      return 0
    })
    onFilter(filtered)
  }, [sort, disabledSources, maxPrice, results])

  const toggleSource = (src) => {
    setDisabledSources((prev) => {
      const next = new Set(prev)
      next.has(src) ? next.delete(src) : next.add(src)
      return next
    })
  }

  const reset = () => { setSort('price_asc'); setDisabledSources(new Set()); setMaxPrice(maxP) }

  return (
    <div className="bg-[#1a1a2e] border border-[#2d2d44] rounded-2xl p-4 mb-4 flex flex-wrap gap-4 items-end">
      <div>
        <label className="block text-xs font-semibold text-slate-500 mb-1.5">Sort by</label>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="text-sm bg-[#16213e] border border-[#2d2d44] text-slate-200 rounded-lg px-3 py-1.5
            focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
        >
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-500 mb-1.5">Stores</label>
        <div className="flex flex-wrap gap-1.5">
          {sources.map((src) => (
            <button
              key={src}
              onClick={() => toggleSource(src)}
              className={`text-xs px-2.5 py-1 rounded-full border transition-all ${
                !disabledSources.has(src)
                  ? 'bg-gradient-to-r from-indigo-500/20 to-violet-500/20 text-indigo-300 border-indigo-500/40'
                  : 'bg-transparent text-slate-600 border-[#2d2d44] line-through'
              }`}
            >
              {src}
            </button>
          ))}
        </div>
      </div>

      {maxP > 0 && (
        <div className="flex-1 min-w-36">
          <label className="block text-xs font-semibold text-slate-500 mb-1.5">
            Max price: <span className="text-indigo-400">{maxPrice.toLocaleString()}</span>
          </label>
          <input
            type="range" min={0} max={maxP} value={maxPrice}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
            className="w-full accent-indigo-500"
          />
        </div>
      )}

      <button
        onClick={reset}
        className="text-xs px-3 py-1.5 rounded-lg border border-[#2d2d44] text-slate-500
          hover:border-indigo-500/40 hover:text-indigo-400 hover:bg-indigo-500/10 transition-all"
      >
        Reset
      </button>
    </div>
  )
}
