'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

// ─────────────────────────────────────────────
// ROOT PAGE — checks if user has completed onboarding
// If yes  → go to /dashboard
// If no   → go to /onboarding
// ─────────────────────────────────────────────
export default function Home() {
  const router = useRouter()

  useEffect(() => {
    const northStars = localStorage.getItem('pulse_north_stars')
    if (northStars) {
      router.replace('/dashboard')
    } else {
      router.replace('/onboarding')
    }
  }, [router])

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <div className="w-16 h-16 rounded-full bg-pulse-accent pulse-glow mx-auto mb-4 flex items-center justify-center">
          <span className="text-2xl">🫀</span>
        </div>
        <p className="text-pulse-muted text-sm">Loading Pulse...</p>
      </div>
    </div>
  )
}
