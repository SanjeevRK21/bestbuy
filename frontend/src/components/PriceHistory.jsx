import { useEffect, useState } from 'react'
import { LineChart, Line, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { apiUrl } from '../api'

const COLORS = ['#3b82f6', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6', '#06b6d4']

export default function PriceHistory({ query, country }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!query) return
    setLoading(true)
    fetch(apiUrl(`/api/history?q=${encodeURIComponent(query)}&country=${country}`))
      .then((r) => r.json())
      .then((d) => setData(d.history || {}))
      .catch(() => setData({}))
      .finally(() => setLoading(false))
  }, [query, country])

  if (loading) {
    return (
      <div className="mt-6 bg-white border border-gray-200 rounded-2xl p-4 animate-pulse">
        <div className="h-4 bg-gray-200 rounded w-1/4 mb-4" />
        <div className="h-40 bg-gray-100 rounded" />
      </div>
    )
  }

  const sources = data ? Object.keys(data) : []
  const hasData = sources.some((s) => data[s]?.length > 1)

  if (!hasData) {
    return (
      <div className="mt-6 bg-white border border-gray-100 rounded-2xl p-4 text-sm text-gray-400 text-center">
        📈 No history yet — prices will appear here after a few searches for this product
      </div>
    )
  }

  // Merge all timestamps into unified chart rows
  const allDates = [...new Set(sources.flatMap((s) => data[s].map((p) => p.timestamp.slice(0, 10))))].sort()
  const chartData = allDates.map((date) => {
    const row = { date }
    sources.forEach((src) => {
      const match = data[src].find((p) => p.timestamp.slice(0, 10) === date)
      if (match) row[src] = match.price
    })
    return row
  })

  return (
    <div className="mt-6 bg-white border border-gray-200 rounded-2xl p-4">
      <h3 className="text-sm font-semibold text-gray-700 mb-3">📈 Price History</h3>
      <ResponsiveContainer width="100%" height={200}>
        <LineChart data={chartData}>
          <XAxis dataKey="date" tick={{ fontSize: 11 }} />
          <YAxis tick={{ fontSize: 11 }} />
          <Tooltip />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          {sources.map((src, i) => (
            <Line
              key={src}
              type="monotone"
              dataKey={src}
              stroke={COLORS[i % COLORS.length]}
              strokeWidth={2}
              dot={false}
              connectNulls
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
