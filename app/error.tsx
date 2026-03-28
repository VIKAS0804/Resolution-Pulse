'use client'

export default function GlobalError({ reset }: { reset: () => void }) {
  return (
    <div className="min-h-screen bg-pulse-bg flex flex-col items-center justify-center px-4 text-center">
      <div className="text-5xl mb-4">⚡</div>
      <h1 className="text-2xl font-bold mb-2">Something went wrong</h1>
      <p className="text-pulse-muted mb-6 text-sm">
        Pulse hit an error. This usually means the API key is missing or a network issue.
      </p>
      <button
        onClick={reset}
        className="bg-pulse-accent hover:bg-violet-600 text-white font-semibold px-6 py-3 rounded-xl transition-colors"
      >
        Try Again
      </button>
    </div>
  )
}
