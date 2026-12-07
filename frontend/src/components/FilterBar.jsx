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
  const [enabledSources, setEnabledSources] = useState(() => new Set(sources))
  const [maxPrice, setMaxPrice] = useState(maxP)

  useEffect(() => {
    setEnabledSources(new Set(sources))
    setMaxPrice(maxP)
  }, [sources.join(), maxP])

  useEffect(() => {
    let filtered = results.filter((r) => enabledSources.has(r.source))
    filtered = filtered.filter((r) => !r.price || r.price <= maxPrice)
    filtered = [...filtered].sort((a, b) => {
      if (sort === 'price_asc') return (a.price || Infinity) - (b.price || Infinity)
      if (sort === 'price_desc') return (b.price || 0) - (a.price || 0)
      if (sort === 'rating') return (b.rating || 0) - (a.rating || 0)
      if (sort === 'store') return a.source.localeCompare(b.source)
      return 0
    })
    onFilter(filtered)
  }, [sort, enabledSources, maxPrice, results])

  const toggleSource = (src) => {
    setEnabledSources((prev) => {
      const next = new Set(prev)
      next.has(src) ? next.delete(src) : next.add(src)
      return next
    })
  }

  const reset = () => {
    setSort('price_asc')
    setEnabledSources(new Set(sources))
    setMaxPrice(maxP)
  }

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-4 mb-4 flex flex-wrap gap-4 items-end">
      {/* Sort */}
      <div>
        <label className="block text-xs font-semibold text-gray-500 mb-1">Sort by</label>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-400"
        >
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </div>

      {/* Store filter */}
      <div>
        <label className="block text-xs font-semibold text-gray-500 mb-1">Stores</label>
        <div className="flex flex-wrap gap-1.5">
          {sources.map((src) => (
            <button
              key={src}
              onClick={() => toggleSource(src)}
              className={`text-xs px-2.5 py-1 rounded-full border transition-colors ${
                enabledSources.has(src)
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-gray-500 border-gray-300 line-through'
              }`}
            >
              {src}
            </button>
          ))}
        </div>
      </div>

      {/* Max price */}
      {maxP > 0 && (
        <div className="flex-1 min-w-36">
          <label className="block text-xs font-semibold text-gray-500 mb-1">
            Max price: <span className="text-blue-600">{maxPrice}</span>
          </label>
          <input
            type="range"
            min={0}
            max={maxP}
            value={maxPrice}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
            className="w-full accent-blue-600"
          />
        </div>
      )}

      <button
        onClick={reset}
        className="text-xs px-3 py-1.5 rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50 transition-colors"
      >
        Reset
      </button>
    </div>
  )
}
