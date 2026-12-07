export default function VerdictSummary({ verdict, loading }) {
  if (loading) {
    return (
      <div className="mt-6 bg-white border border-gray-200 rounded-2xl p-5 animate-pulse">
        <div className="h-4 bg-gray-200 rounded w-1/4 mb-3" />
        <div className="h-3 bg-gray-100 rounded w-full mb-2" />
        <div className="h-3 bg-gray-100 rounded w-5/6 mb-2" />
        <div className="h-3 bg-gray-100 rounded w-4/6" />
      </div>
    )
  }

  if (!verdict) {
    return (
      <div className="mt-6 bg-amber-50 border border-amber-200 rounded-2xl p-4 text-sm text-amber-700 flex items-start gap-2">
        <span className="text-lg">✨</span>
        <span>
          <strong>AI Verdict not available.</strong> Add <code className="bg-amber-100 px-1 rounded">GROQ_API_KEY</code> to <code className="bg-amber-100 px-1 rounded">backend/.env</code> to get an AI summary of Reddit reviews.
        </span>
      </div>
    )
  }

  return (
    <div className="mt-6 bg-gradient-to-r from-violet-50 to-blue-50 border border-violet-200 rounded-2xl p-5">
      <h3 className="text-sm font-bold text-violet-800 mb-2 flex items-center gap-1.5">
        <span>✨</span> AI Verdict
      </h3>
      <p className="text-sm text-gray-700 leading-relaxed">{verdict}</p>
    </div>
  )
}
