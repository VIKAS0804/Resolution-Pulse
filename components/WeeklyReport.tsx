'use client'

// ─────────────────────────────────────────────
// WEEKLY REPORT CARD COMPONENT
// Shareable summary of the user's week.
// IS Person: make this look great — it's a key demo moment.
// ─────────────────────────────────────────────

import type { Task, NorthStars } from '../lib/types'

interface Props {
  tasks: Task[]
  northStars: NorthStars
  weekStart?: string
}

export default function WeeklyReport({ tasks, northStars, weekStart }: Props) {
  const completed = tasks.filter(t => t.status === 'completed')
  const pending = tasks.filter(t => t.status === 'pending')
  const carried = tasks.filter(t => t.carriedCount > 0)

  const completionRate = tasks.length > 0
    ? Math.round((completed.length / tasks.length) * 100)
    : 0

  const totalFocusMinutes = completed
    .filter(t => t.type === 'deep')
    .reduce((sum, t) => sum + t.estimatedMinutes, 0)

  const today = new Date()
  const weekLabel = weekStart ?? `Week of ${today.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`

  // North star progress indicators
  const northStarProgress = [
    { label: 'Today', key: 'today', emoji: '📅', done: completed.some(t => t.northStarKey === 'today') },
    { label: 'Week', key: 'week', emoji: '📆', done: completionRate >= 60 },
    { label: 'Month', key: 'month', emoji: '🗓️', done: completionRate >= 80 },
  ]

  return (
    <div className="bg-pulse-card border border-pulse-border rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-pulse-accent/20 to-violet-900/20 border-b border-pulse-border px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-pulse-accentLight font-bold uppercase tracking-wider">Weekly Report</p>
            <p className="text-lg font-bold mt-0.5">{weekLabel}</p>
          </div>
          <div className="text-3xl">📊</div>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-3 divide-x divide-pulse-border border-b border-pulse-border">
        <Stat
          value={`${completionRate}%`}
          label="Completion"
          color={completionRate >= 70 ? 'text-pulse-green' : completionRate >= 40 ? 'text-pulse-yellow' : 'text-pulse-red'}
        />
        <Stat
          value={`${Math.round(totalFocusMinutes / 60)}h`}
          label="Deep Work"
          color="text-pulse-accentLight"
        />
        <Stat
          value={`${completed.length}/${tasks.length}`}
          label="Tasks Done"
          color="text-pulse-text"
        />
      </div>

      {/* Completion bar */}
      <div className="px-6 py-4 border-b border-pulse-border">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-pulse-muted">Weekly Progress</span>
          <span className="text-xs font-bold text-pulse-accentLight">{completionRate}%</span>
        </div>
        <div className="h-2 bg-pulse-bg rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-pulse-accent to-violet-400 rounded-full transition-all duration-1000"
            style={{ width: `${completionRate}%` }}
          />
        </div>
      </div>

      {/* North star progress */}
      <div className="px-6 py-4 border-b border-pulse-border">
        <p className="text-xs text-pulse-muted uppercase tracking-wider mb-3">North Star Progress</p>
        <div className="space-y-2">
          {northStarProgress.map(ns => (
            <div key={ns.key} className="flex items-center gap-3">
              <span className="text-base">{ns.emoji}</span>
              <span className="text-xs text-pulse-muted flex-1 truncate">{northStars[ns.key as keyof NorthStars]}</span>
              <span className={`text-xs font-bold ${ns.done ? 'text-pulse-green' : 'text-pulse-muted'}`}>
                {ns.done ? '✓' : '○'}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Insight */}
      <div className="px-6 py-4">
        <p className="text-xs text-pulse-muted uppercase tracking-wider mb-2">Pulse Insight</p>
        <p className="text-sm text-pulse-text">
          {completionRate >= 70
            ? `Strong week, ${northStars.name}. Your deep work hours are paying off.`
            : carried.length > 2
            ? `${northStars.name}, ${carried.length} tasks were carried this week. Let's tighten the plan.`
            : `${northStars.name}, you're building momentum. Protect your peak windows next week.`
          }
        </p>
      </div>
    </div>
  )
}

function Stat({ value, label, color }: { value: string; label: string; color: string }) {
  return (
    <div className="px-4 py-4 text-center">
      <p className={`text-2xl font-bold ${color}`}>{value}</p>
      <p className="text-xs text-pulse-muted mt-1">{label}</p>
    </div>
  )
}
