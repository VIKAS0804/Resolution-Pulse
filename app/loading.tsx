export default function Loading() {
  return (
    <div className="min-h-screen bg-pulse-bg flex items-center justify-center">
      <div className="text-center">
        <div className="w-14 h-14 rounded-full bg-pulse-accent pulse-glow mx-auto mb-4 flex items-center justify-center text-2xl">
          🫀
        </div>
        <p className="text-pulse-muted text-sm animate-pulse">Loading Pulse...</p>
      </div>
    </div>
  )
}
