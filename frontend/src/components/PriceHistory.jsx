import { useEffect, useState } from 'react'
import { LineChart, Line, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid } from 'recharts'
import { motion } from 'framer-motion'
import { apiUrl } from '../api'

const COLORS = ['#6366f1', '#06b6d4', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444']

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-[#1a1a2e] border border-[#2d2d44] rounded-xl p-3 shadow-xl text-xs">
      <p className="text-slate-400 mb-1">{label}</p>
      {payload.map((p) => (
        <p key={p.name} style={{ color: p.color }} className="font-semibold">
          {p.name}: {p.value?.toLocaleString()}
        </p>
      ))}
    </div>
  )
}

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

  if (loading) return (
    <div className="mt-6 bg-[#1a1a2e] border border-[#2d2d44] rounded-2xl p-4 animate-pulse">
      <div className="h-4 bg-[#2d2d44] rounded w-1/4 mb-4" />
      <div className="h-40 bg-[#16213e] rounded-xl" />
    </div>
  )

  const sources = data ? Object.keys(data) : []
  const hasData = sources.some((s) => data[s]?.length > 1)

  if (!hasData) return (
    <div className="mt-6 bg-[#1a1a2e] border border-[#2d2d44] rounded-2xl p-4 text-sm text-slate-600 text-center">
      📈 Price history builds up after a few searches for this product
    </div>
  )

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
    <motion.div
      initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
      className="mt-6 bg-[#1a1a2e] border border-[#2d2d44] rounded-2xl p-5"
    >
      <h3 className="text-sm font-semibold text-slate-300 mb-4 flex items-center gap-2">
        <span>📈</span> Price History
      </h3>
      <ResponsiveContainer width="100%" height={200}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#2d2d44" />
          <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={{ stroke: '#2d2d44' }} tickLine={false} />
          <YAxis tick={{ fontSize: 10, fill: '#64748b' }} axisLine={{ stroke: '#2d2d44' }} tickLine={false} />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ fontSize: 11, color: '#94a3b8' }} />
          {sources.map((src, i) => (
            <Line
              key={src} type="monotone" dataKey={src}
              stroke={COLORS[i % COLORS.length]} strokeWidth={2}
              dot={{ r: 3, fill: COLORS[i % COLORS.length] }}
              activeDot={{ r: 5 }}
              connectNulls
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </motion.div>
  )
}
