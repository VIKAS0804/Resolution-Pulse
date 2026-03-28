'use client'

// ─────────────────────────────────────────────
// NORTH STARS SIDEBAR COMPONENT
// Compact display of all 5 goals.
// Used in dashboard sidebar or modal.
// ─────────────────────────────────────────────

import type { NorthStars } from '../lib/types'

interface Props {
  northStars: NorthStars
  highlightKey?: keyof NorthStars
}

const STAR_CONFIG = [
  { key: 'today',     emoji: '📅', label: 'Today',       color: 'border-pulse-yellow/40 bg-pulse-yellow/5' },
  { key: 'week',      emoji: '📆', label: 'This Week',   color: 'border-pulse-green/40 bg-pulse-green/5' },
  { key: 'month',     emoji: '🗓️', label: 'This Month',  color: 'border-blue-400/40 bg-blue-400/5' },
  { key: 'year',      emoji: '🎯', label: 'This Year',   color: 'border-pulse-accent/40 bg-pulse-accent/5' },
  { key: 'fiveYears', emoji: '🔭', label: '5-Year Vision', color: 'border-pink-400/40 bg-pink-400/5' },
] as const

export default function NorthStarsSidebar({ northStars, highlightKey }: Props) {
  return (
    <div className="space-y-2">
      <p className="text-xs text-pulse-muted uppercase tracking-wider px-1 mb-3">Your North Stars</p>
      {STAR_CONFIG.map(star => (
        <div
          key={star.key}
          className={`flex items-start gap-3 border rounded-xl px-4 py-3 transition-all ${star.color} ${
            highlightKey === star.key ? 'ring-1 ring-pulse-accent' : ''
          }`}
        >
          <span className="text-xl shrink-0 mt-0.5">{star.emoji}</span>
          <div className="min-w-0">
            <p className="text-xs text-pulse-muted font-semibold">{star.label}</p>
            <p className="text-sm text-pulse-text font-medium leading-snug mt-0.5 break-words">
              {northStars[star.key]}
            </p>
          </div>
        </div>
      ))}
    </div>
  )
}
