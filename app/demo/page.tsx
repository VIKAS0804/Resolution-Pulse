'use client'

// ─────────────────────────────────────────────
// DEMO CONTROL PAGE — /demo
// Secret page for hackathon demo management.
// Load seed data, reset, or jump to any screen.
// Visit: localhost:3000/demo
// ─────────────────────────────────────────────

import { useRouter } from 'next/navigation'
import { loadDemoData, clearDemoData } from '../../data/demoSeed'
import { STORAGE_KEYS } from '../../lib/types'

export default function DemoPage() {
  const router = useRouter()

  function handleLoad() {
    loadDemoData()
    router.push('/dashboard')
  }

  function handleReset() {
    clearDemoData()
    router.push('/onboarding')
  }

  function handleClearBrief() {
    localStorage.removeItem(STORAGE_KEYS.MORNING_BRIEF)
    localStorage.removeItem(STORAGE_KEYS.BRIEF_DATE)
    router.push('/dashboard')
  }

  return (
    <div className="min-h-screen bg-pulse-bg flex flex-col items-center justify-center px-4 gap-4">
      <div className="text-center mb-6">
        <div className="text-4xl mb-2">🎮</div>
        <h1 className="text-2xl font-bold">Demo Controls</h1>
        <p className="text-pulse-muted text-sm mt-1">For hackathon use only — visit /demo</p>
      </div>

      <div className="w-full max-w-sm space-y-3">
        <DemoButton
          emoji="🚀"
          label="Load Demo Data + Go to Dashboard"
          desc="Pre-loads Vikas's profile and 5 realistic tasks"
          onClick={handleLoad}
          color="bg-pulse-accent hover:bg-violet-600"
        />
        <DemoButton
          emoji="🌅"
          label="Force Regenerate Morning Brief"
          desc="Clears cached brief so it regenerates on dashboard"
          onClick={handleClearBrief}
          color="bg-pulse-green/20 hover:bg-pulse-green/30 border border-pulse-green/30 text-pulse-green"
        />
        <DemoButton
          emoji="🔄"
          label="Full Reset → Onboarding"
          desc="Clears all data and restarts from scratch"
          onClick={handleReset}
          color="bg-pulse-red/20 hover:bg-pulse-red/30 border border-pulse-red/30 text-pulse-red"
        />
        <DemoButton
          emoji="📋"
          label="Go to Dashboard"
          onClick={() => router.push('/dashboard')}
          color="bg-pulse-card border border-pulse-border hover:border-pulse-accent text-pulse-text"
        />
      </div>
    </div>
  )
}

function DemoButton({
  emoji, label, desc, onClick, color
}: {
  emoji: string
  label: string
  desc?: string
  onClick: () => void
  color: string
}) {
  return (
    <button
      onClick={onClick}
      className={`w-full text-left px-5 py-4 rounded-2xl transition-colors ${color}`}
    >
      <p className="font-semibold text-sm">{emoji} {label}</p>
      {desc && <p className="text-xs opacity-60 mt-0.5">{desc}</p>}
    </button>
  )
}
