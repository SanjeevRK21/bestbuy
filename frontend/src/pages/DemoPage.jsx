import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  LineChart, Line, XAxis, YAxis, Tooltip,
  Legend, ResponsiveContainer, CartesianGrid,
} from 'recharts'
import PriceCard from '../components/PriceCard'

const mockWishlist = {
  items: [],
  isInWishlist: () => false,
  addItem: () => {},
  removeItem: () => {},
}

const DEMO_PRICES = [
  { source: 'eBay', title: 'Sony WH-1000XM5 Wireless Noise Cancelling Headphones', price: 261, price_raw: '$261.00', link: '#', thumbnail: '', rating: 4.6, reviews: 2341 },
  { source: 'Amazon', title: 'Sony WH-1000XM5 Headphones - Black', price: 279, price_raw: '$279.00', link: '#', thumbnail: '', rating: 4.8, reviews: 15200 },
  { source: 'Costco', title: 'Sony WH-1000XM5 Bundle with Case', price: 269, price_raw: '$269.00', link: '#', thumbnail: '', rating: 4.7, reviews: 890 },
  { source: 'Walmart', title: 'Sony WH-1000XM5 Wireless Headphones', price: 289, price_raw: '$289.00', link: '#', thumbnail: '', rating: 4.5, reviews: 3100 },
  { source: 'Best Buy', title: 'Sony WH-1000XM5 - Noise Canceling Headphones', price: 299, price_raw: '$299.00', link: '#', thumbnail: '', rating: 4.7, reviews: 5600 },
  { source: 'Flipkart', title: 'Sony WH-1000XM5 Headphones', price: 22999, price_raw: '₹22,999', link: '#', thumbnail: '', rating: 4.6, reviews: 980 },
]

const DEMO_HISTORY = [
  { date: 'Nov 12', eBay: 299, Amazon: 349, 'Best Buy': 349 },
  { date: 'Nov 15', eBay: 289, Amazon: 349, 'Best Buy': 349 },
  { date: 'Nov 18', eBay: 279, Amazon: 329, 'Best Buy': 349 },
  { date: 'Nov 22', eBay: 285, Amazon: 329, 'Best Buy': 329 },
  { date: 'Nov 25', eBay: 275, Amazon: 309, 'Best Buy': 329 },
  { date: 'Nov 28', eBay: 269, Amazon: 299, 'Best Buy': 299 },
  { date: 'Dec 02', eBay: 265, Amazon: 289, 'Best Buy': 299 },
  { date: 'Dec 05', eBay: 261, Amazon: 279, 'Best Buy': 299 },
]

const DEMO_REDDIT = [
  {
    title: 'WH-1000XM5 vs QC45 — which should I get?',
    subreddit: 'r/headphones',
    upvotes: 847,
    sentiment: 'positive',
    excerpt: 'The XM5 wins on ANC and call quality. I switched from the XM4 and the flat-folding issue is real but manageable.',
  },
  {
    title: 'Sony WH-1000XM5 is on sale — worth it at $280?',
    subreddit: 'r/deals',
    upvotes: 412,
    sentiment: 'positive',
    excerpt: "If you've been eyeing these, $280 is a solid deal. I've owned mine for 8 months, zero complaints.",
  },
  {
    title: 'Disappointed with XM5 durability after 1 year',
    subreddit: 'r/sony',
    upvotes: 231,
    sentiment: 'negative',
    excerpt: 'The hinge cracked after about 14 months of daily use. Sony support was helpful but it took 3 weeks.',
  },
]

const CHART_COLORS = ['#6366f1', '#06b6d4', '#10b981']

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-[#1a1a2e] border border-[#2d2d44] rounded-xl p-3 shadow-xl text-xs">
      <p className="text-slate-400 mb-1">{label}</p>
      {payload.map((p) => (
        <p key={p.name} style={{ color: p.color }} className="font-semibold">
          {p.name}: ${p.value}
        </p>
      ))}
    </div>
  )
}

function SectionLabel({ children, color = 'bg-indigo-500' }) {
  return (
    <div className="flex items-center gap-2 mb-4">
      <div className={`w-1 h-4 rounded-full ${color}`} />
      <p className="text-xs font-bold uppercase tracking-widest text-slate-500">{children}</p>
    </div>
  )
}

const fade = (delay = 0) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.45, delay },
})

export default function DemoPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-10">

      {/* Demo banner */}
      <div className="bg-violet-500/10 border border-violet-500/20 rounded-xl px-4 py-2 text-sm text-violet-300 mb-8 text-center">
        👁 Demo Mode — all data below is static and for illustration only.
      </div>

      {/* Demo hero */}
      <motion.div {...fade(0)} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-100 mb-1">
            ShopNex <span className="gradient-text">in Action</span>
          </h1>
          <p className="text-slate-400">Here's what a real search for <span className="text-slate-200 font-medium">Sony WH-1000XM5</span> looks like.</p>
        </div>
        <Link
          to="/?q=Sony+WH-1000XM5"
          className="btn-gradient px-5 py-2.5 rounded-xl text-sm font-semibold flex-shrink-0 text-center"
        >
          Try a real search →
        </Link>
      </motion.div>

      {/* Section 1: Price Results */}
      <motion.section {...fade(0.1)} className="mb-10">
        <SectionLabel color="bg-indigo-500">Price Results</SectionLabel>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {DEMO_PRICES.map((item, i) => (
            <PriceCard
              key={item.source}
              item={item}
              index={i}
              isBest={i === 0}
              wishlist={mockWishlist}
              onAlertClick={() => {}}
              showDetails={false}
            />
          ))}
        </div>
      </motion.section>

      {/* Section 2: AI Verdict */}
      <motion.section {...fade(0.15)} className="mb-10">
        <SectionLabel color="bg-emerald-500">AI Verdict (Groq)</SectionLabel>
        <div className="card-dark p-5 border-l-4 border-emerald-500">
          <div className="flex flex-wrap items-center gap-3 mb-3">
            <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs px-2 py-0.5 rounded-full font-medium">
              ⚡ Groq LLM
            </span>
            <span className="text-emerald-400 font-bold text-lg">✅ Good Buy</span>
          </div>
          <p className="text-sm text-slate-300 leading-relaxed mb-4">
            The Sony WH-1000XM5 offers best-in-class noise cancellation and improved call quality over its predecessor.
            Reddit users consistently praise the comfort for long sessions and the Speak-to-Chat feature. At $261 on eBay,
            it's currently at its lowest seen price — a strong buy.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
            <div>
              <p className="text-xs font-semibold text-emerald-400 mb-1.5">Pros</p>
              <ul className="space-y-1">
                {['Industry-leading ANC', 'Comfortable for all-day wear'].map((p) => (
                  <li key={p} className="flex items-center gap-1.5 text-xs text-slate-300">
                    <span className="text-emerald-500">✓</span> {p}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-xs font-semibold text-red-400 mb-1.5">Cons</p>
              <ul className="space-y-1">
                {['No IP rating for water resistance'].map((c) => (
                  <li key={c} className="flex items-center gap-1.5 text-xs text-slate-300">
                    <span className="text-red-500">✗</span> {c}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <p className="text-xs text-slate-600">Powered by Groq LLaMA · Based on 12 Reddit posts</p>
        </div>
      </motion.section>

      {/* Section 3: Gemini Research */}
      <motion.section {...fade(0.2)} className="mb-10">
        <SectionLabel color="bg-violet-500">Gemini Research Agent</SectionLabel>
        <div className="card-dark p-5 border border-violet-500/30">
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <span className="bg-violet-500/10 text-violet-400 border border-violet-500/20 text-xs px-2 py-0.5 rounded-full font-medium">
              🔬 Gemini Research Agent
            </span>
            <span className="text-violet-400 font-extrabold text-2xl font-mono">8.5 <span className="text-sm text-slate-500 font-normal">/ 10</span></span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <div>
              <p className="text-xs font-semibold text-emerald-400 mb-1.5">Pros</p>
              <ul className="space-y-1">
                {['Best noise cancellation available', 'Multipoint Bluetooth connection', '30hr battery life'].map((p) => (
                  <li key={p} className="flex items-center gap-1.5 text-xs text-slate-300">
                    <span className="text-emerald-500">✓</span> {p}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-xs font-semibold text-red-400 mb-1.5">Cons</p>
              <ul className="space-y-1">
                {['No IP/water resistance rating', 'Premium price vs competition'].map((c) => (
                  <li key={c} className="flex items-center gap-1.5 text-xs text-slate-300">
                    <span className="text-red-500">✗</span> {c}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="mb-3">
            <p className="text-xs font-semibold text-slate-500 mb-1.5">Competitors</p>
            <div className="flex gap-2">
              {['Bose QC45', 'Apple AirPods Max'].map((c) => (
                <span key={c} className="text-xs px-3 py-1 rounded-full bg-[#16213e] border border-[#2d2d44] text-slate-400">{c}</span>
              ))}
            </div>
          </div>
          <p className="text-xs text-slate-400 italic border-t border-[#2d2d44] pt-3 mb-2">
            Current price of $261 is 13% below the 30-day average of $299. eBay listings have been trending downward this week.
          </p>
          <p className="text-xs text-slate-600">Powered by Gemini 2.0 Flash</p>
        </div>
      </motion.section>

      {/* Section 4: Price History */}
      <motion.section {...fade(0.25)} className="mb-10">
        <SectionLabel color="bg-cyan-500">30-Day Price History</SectionLabel>
        <div className="card-dark p-5">
          <h3 className="text-sm font-semibold text-slate-300 mb-4 flex items-center gap-2">
            <span>📈</span> Price History — Sony WH-1000XM5
          </h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={DEMO_HISTORY}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2d2d44" />
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={{ stroke: '#2d2d44' }} tickLine={false} />
              <YAxis domain={[240, 360]} tick={{ fontSize: 10, fill: '#64748b' }} axisLine={{ stroke: '#2d2d44' }} tickLine={false} tickFormatter={(v) => `$${v}`} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: 11, color: '#94a3b8' }} />
              {['eBay', 'Amazon', 'Best Buy'].map((src, i) => (
                <Line
                  key={src}
                  type="monotone"
                  dataKey={src}
                  stroke={CHART_COLORS[i]}
                  strokeWidth={2}
                  dot={{ r: 3, fill: CHART_COLORS[i] }}
                  activeDot={{ r: 5 }}
                  connectNulls
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </motion.section>

      {/* Section 5: Reddit Reviews */}
      <motion.section {...fade(0.3)} className="mb-14">
        <SectionLabel color="bg-orange-500">Reddit Community Reviews</SectionLabel>
        <div className="flex flex-col gap-3">
          {DEMO_REDDIT.map((post) => (
            <div key={post.title} className="card-dark p-4">
              <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
                <p className="text-sm font-semibold text-slate-200 leading-snug flex-1">{post.title}</p>
                <span className={`text-xs px-2 py-0.5 rounded-full border font-medium flex-shrink-0 ${
                  post.sentiment === 'positive'
                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                    : 'bg-red-500/10 text-red-400 border-red-500/20'
                }`}>
                  {post.sentiment === 'positive' ? '😊 Positive' : '😞 Negative'}
                </span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed mb-3">{post.excerpt}</p>
              <div className="flex items-center gap-3 text-xs text-slate-600">
                <span className="text-amber-400 font-medium">▲ {post.upvotes.toLocaleString()}</span>
                <span>{post.subreddit}</span>
              </div>
            </div>
          ))}
        </div>
      </motion.section>

      {/* Bottom CTA */}
      <motion.div {...fade(0.4)} className="text-center border-t border-[#2d2d44] pt-10">
        <h2 className="text-2xl font-bold text-slate-100 mb-2">Ready to find your best price?</h2>
        <p className="text-slate-500 text-sm mb-6">Search any product — real results in seconds.</p>
        <Link to="/" className="btn-gradient inline-block px-8 py-3 rounded-xl text-base font-semibold shadow-lg">
          Try a real search →
        </Link>
      </motion.div>

    </div>
  )
}
