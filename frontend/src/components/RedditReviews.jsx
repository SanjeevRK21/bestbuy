import { motion } from 'framer-motion'

const SENTIMENT_COLOR = {
  positive: { badge: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20', label: '😊 Positive' },
  negative: { badge: 'bg-red-500/10 text-red-400 border-red-500/20', label: '😞 Negative' },
  neutral: { badge: 'bg-slate-500/10 text-slate-400 border-slate-500/20', label: '😐 Neutral' },
  unknown: { badge: 'bg-slate-500/10 text-slate-500 border-slate-500/20', label: '?' },
}

function SentimentBar({ summary }) {
  const total = summary.positive + summary.negative + summary.neutral || 1
  return (
    <div className="mb-6 bg-[#1a1a2e] border border-[#2d2d44] rounded-2xl p-4">
      <p className="text-sm font-semibold text-slate-300 mb-3">
        Community Sentiment — <span className="text-indigo-400">{summary.total} posts</span>
      </p>
      <div className="flex rounded-full overflow-hidden h-2.5 bg-[#16213e]">
        <div className="bg-emerald-500 transition-all duration-700" style={{ width: `${(summary.positive / total) * 100}%` }} />
        <div className="bg-slate-600 transition-all duration-700" style={{ width: `${(summary.neutral / total) * 100}%` }} />
        <div className="bg-red-500 transition-all duration-700" style={{ width: `${(summary.negative / total) * 100}%` }} />
      </div>
      <div className="flex gap-5 mt-3 text-xs text-slate-500">
        <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-500" />{summary.positive} positive</span>
        <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-slate-600" />{summary.neutral} neutral</span>
        <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-red-500" />{summary.negative} negative</span>
      </div>
    </div>
  )
}

function PostCard({ post, index }) {
  const sc = SENTIMENT_COLOR[post.sentiment] || SENTIMENT_COLOR.neutral
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.04 }}
      className="bg-[#1a1a2e] border border-[#2d2d44] rounded-xl p-4 hover:border-indigo-500/30 transition-all"
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <a href={post.url} target="_blank" rel="noopener noreferrer"
           className="text-sm font-semibold text-slate-200 hover:text-indigo-400 transition-colors line-clamp-2 flex-1">
          {post.title}
        </a>
        <span className={`text-xs px-2 py-0.5 rounded-full border whitespace-nowrap font-medium ${sc.badge}`}>
          {sc.label}
        </span>
      </div>
      <div className="flex gap-3 text-xs text-slate-600 mb-3">
        <span className="text-indigo-500/70">r/{post.subreddit}</span>
        <span>↑ {post.score}</span>
        <span>{post.num_comments} comments</span>
        {post.created && <span>{post.created}</span>}
      </div>
      {post.text && (
        <p className="text-xs text-slate-500 line-clamp-2 mb-3">{post.text}</p>
      )}
      {post.top_comments?.length > 0 && (
        <div className="space-y-1.5">
          {post.top_comments.map((c, i) => (
            <div key={i} className="bg-[#16213e] rounded-lg px-3 py-2 text-xs text-slate-400 line-clamp-2">
              <span className="font-medium text-slate-500">↑ {c.score}</span> — {c.text}
            </div>
          ))}
        </div>
      )}
    </motion.div>
  )
}

export default function RedditReviews({ data, loading }) {
  if (loading) {
    return (
      <div className="mt-10">
        <h2 className="text-xl font-bold text-slate-200 mb-4">What Reddit Says</h2>
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="border border-[#2d2d44] rounded-xl p-4 bg-[#1a1a2e] animate-pulse">
              <div className="h-4 bg-[#2d2d44] rounded w-3/4 mb-2" />
              <div className="h-3 bg-[#16213e] rounded w-1/4" />
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (!data) return null

  const { posts, summary } = data

  if (summary?.error) {
    return (
      <div className="mt-10 p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-sm text-amber-400">
        <strong>Reddit search unavailable:</strong> {summary.error}
      </div>
    )
  }

  if (!posts?.length) {
    return (
      <div className="mt-10 p-4 rounded-xl bg-[#1a1a2e] border border-[#2d2d44] text-sm text-slate-500 text-center">
        No Reddit discussions found for this product.
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}
      className="mt-10"
    >
      <h2 className="text-xl font-bold text-slate-200 mb-4">What Reddit Says</h2>
      <SentimentBar summary={summary} />
      <div className="space-y-3">
        {posts.map((post, i) => (
          <PostCard key={post.id} post={post} index={i} />
        ))}
      </div>
    </motion.div>
  )
}
