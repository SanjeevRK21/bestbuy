const SENTIMENT_COLOR = {
  positive: { bar: 'bg-green-500', badge: 'bg-green-100 text-green-700', label: '😊 Positive' },
  negative: { bar: 'bg-red-500', badge: 'bg-red-100 text-red-700', label: '😞 Negative' },
  neutral: { bar: 'bg-gray-400', badge: 'bg-gray-100 text-gray-600', label: '😐 Neutral' },
  unknown: { bar: 'bg-gray-300', badge: 'bg-gray-100 text-gray-500', label: '?' },
}

function SentimentBar({ summary }) {
  const total = summary.positive + summary.negative + summary.neutral || 1
  return (
    <div className="mb-6">
      <p className="text-sm font-semibold text-gray-600 mb-2">
        Overall Reddit Sentiment — {summary.total} posts analysed
      </p>
      <div className="flex rounded-full overflow-hidden h-3">
        <div className="bg-green-500 transition-all" style={{ width: `${(summary.positive / total) * 100}%` }} />
        <div className="bg-gray-300 transition-all" style={{ width: `${(summary.neutral / total) * 100}%` }} />
        <div className="bg-red-400 transition-all" style={{ width: `${(summary.negative / total) * 100}%` }} />
      </div>
      <div className="flex gap-4 mt-2 text-xs text-gray-500">
        <span className="flex items-center gap-1"><span className="inline-block w-2 h-2 rounded-full bg-green-500" /> {summary.positive} positive</span>
        <span className="flex items-center gap-1"><span className="inline-block w-2 h-2 rounded-full bg-gray-300" /> {summary.neutral} neutral</span>
        <span className="flex items-center gap-1"><span className="inline-block w-2 h-2 rounded-full bg-red-400" /> {summary.negative} negative</span>
      </div>
    </div>
  )
}

function PostCard({ post }) {
  const sc = SENTIMENT_COLOR[post.sentiment] || SENTIMENT_COLOR.neutral
  return (
    <div className="border border-gray-200 rounded-xl p-4 bg-white hover:shadow-sm transition-shadow">
      <div className="flex items-start justify-between gap-2 mb-2">
        <a href={post.url} target="_blank" rel="noopener noreferrer"
           className="text-sm font-semibold text-blue-700 hover:underline line-clamp-2 flex-1">
          {post.title}
        </a>
        <span className={`text-xs px-2 py-0.5 rounded-full whitespace-nowrap font-medium ${sc.badge}`}>
          {sc.label}
        </span>
      </div>
      <div className="flex gap-3 text-xs text-gray-400 mb-3">
        <span>r/{post.subreddit}</span>
        <span>↑ {post.score}</span>
        <span>{post.num_comments} comments</span>
        <span>{post.created}</span>
      </div>
      {post.text && (
        <p className="text-xs text-gray-600 line-clamp-2 mb-3">{post.text}</p>
      )}
      {post.top_comments?.length > 0 && (
        <div className="space-y-1.5">
          {post.top_comments.map((c, i) => (
            <div key={i} className="bg-gray-50 rounded-lg px-3 py-2 text-xs text-gray-700 line-clamp-2">
              <span className="font-medium text-gray-500">↑ {c.score}</span> — {c.text}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default function RedditReviews({ data, loading }) {
  if (loading) {
    return (
      <div className="mt-10">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Reddit Reviews</h2>
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="border border-gray-100 rounded-xl p-4 bg-white animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
              <div className="h-3 bg-gray-100 rounded w-1/4" />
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
      <div className="mt-10 p-4 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-800">
        <strong>Reddit not configured:</strong> {summary.error}
        <br />Add your Reddit API keys to <code className="bg-amber-100 px-1 rounded">backend/.env</code> to enable reviews.
      </div>
    )
  }

  if (!posts?.length) {
    return (
      <div className="mt-10 p-4 rounded-xl bg-gray-50 border border-gray-200 text-sm text-gray-500">
        No Reddit discussions found for this product.
      </div>
    )
  }

  return (
    <div className="mt-10">
      <h2 className="text-xl font-bold text-gray-800 mb-4">What Reddit Says</h2>
      <SentimentBar summary={summary} />
      <div className="space-y-3">
        {posts.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
      </div>
    </div>
  )
}
