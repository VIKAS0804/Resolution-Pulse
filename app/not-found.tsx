import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-pulse-bg flex flex-col items-center justify-center text-center px-4">
      <div className="text-5xl mb-4">🫀</div>
      <h1 className="text-2xl font-bold mb-2">Page not found</h1>
      <p className="text-pulse-muted mb-6 text-sm">This page doesn't exist in Pulse.</p>
      <Link href="/" className="bg-pulse-accent text-white font-semibold px-6 py-3 rounded-xl hover:bg-violet-600 transition-colors">
        Go Home
      </Link>
    </div>
  )
}
