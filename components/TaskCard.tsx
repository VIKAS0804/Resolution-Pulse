'use client'

// ─────────────────────────────────────────────
// TASK CARD COMPONENT
// Reusable card for displaying a single task.
// Used in dashboard task list.
// ─────────────────────────────────────────────

import type { Task, NorthStars } from '../lib/types'

interface Props {
  task: Task
  northStars: NorthStars
  onNudge: (task: Task) => void
  onComplete: (taskId: string) => void
  nudgeLoading?: boolean
}

const TYPE_STYLES: Record<string, string> = {
  deep: 'bg-violet-500/20 text-violet-300',
  creative: 'bg-pink-500/20 text-pink-300',
  learning: 'bg-blue-500/20 text-blue-300',
  admin: 'bg-gray-500/20 text-gray-300',
}

const TYPE_EMOJI: Record<string, string> = {
  deep: '🧠',
  creative: '🎨',
  learning: '📚',
  admin: '📋',
}

const PRIORITY_DOT: Record<string, string> = {
  urgent: 'bg-pulse-red',
  high: 'bg-pulse-yellow',
  medium: 'bg-pulse-green',
  low: 'bg-pulse-muted',
}

const NORTH_STAR_LABELS: Record<string, string> = {
  today: '📅 Today',
  week: '📆 Week',
  month: '🗓️ Month',
  year: '🎯 Year',
  fiveYears: '🔭 5-Year',
}

export default function TaskCard({ task, northStars, onNudge, onComplete, nudgeLoading }: Props) {
  const isCarried = task.carriedCount > 0
  const daysUntilDue = Math.ceil(
    (new Date(task.deadline).getTime() - Date.now()) / 86400000
  )
  const isDueToday = daysUntilDue <= 0
  const isDueSoon = daysUntilDue <= 2

  return (
    <div className={`bg-pulse-card border rounded-2xl p-5 transition-all ${
      isCarried ? 'border-pulse-red/40' : 'border-pulse-border'
    }`}>
      {/* Top row */}
      <div className="flex items-start gap-3 mb-3">
        <div className="flex-1 min-w-0">
          {/* Badges */}
          <div className="flex flex-wrap items-center gap-1.5 mb-2">
            {/* Priority dot */}
            <div className={`w-2 h-2 rounded-full shrink-0 ${PRIORITY_DOT[task.priority]}`} />

            {/* Carried badge */}
            {isCarried && (
              <span className="text-xs bg-pulse-red/20 text-pulse-red px-2 py-0.5 rounded-full font-medium">
                Carried {task.carriedCount}×
              </span>
            )}

            {/* Type badge */}
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${TYPE_STYLES[task.type]}`}>
              {TYPE_EMOJI[task.type]} {task.type}
            </span>

            {/* Due badge */}
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
              isDueToday ? 'bg-pulse-red/20 text-pulse-red' :
              isDueSoon ? 'bg-pulse-yellow/20 text-pulse-yellow' :
              'bg-pulse-border text-pulse-muted'
            }`}>
              {isDueToday ? 'Due today' : isDueSoon ? `Due in ${daysUntilDue}d` : new Date(task.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            </span>
          </div>

          {/* Title */}
          <p className="font-semibold text-pulse-text leading-snug">{task.title}</p>

          {/* Meta */}
          <div className="flex items-center gap-3 mt-1.5">
            <span className="text-xs text-pulse-muted">~{task.estimatedMinutes}min</span>
            {task.aiEstimatedMinutes && task.aiEstimatedMinutes !== task.estimatedMinutes && (
              <span className="text-xs text-pulse-accentLight">AI: ~{task.aiEstimatedMinutes}min</span>
            )}
            <span className="text-xs text-pulse-muted">{NORTH_STAR_LABELS[task.northStarKey]}</span>
          </div>
        </div>
      </div>

      {/* North star connection */}
      <div className="bg-pulse-bg rounded-xl px-3 py-2 mb-3">
        <p className="text-xs text-pulse-muted truncate">
          → <span className="text-pulse-text">{northStars[task.northStarKey as keyof NorthStars]}</span>
        </p>
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        <button
          onClick={() => onNudge(task)}
          disabled={nudgeLoading}
          className="flex-1 text-sm bg-pulse-bg hover:bg-pulse-border border border-pulse-border text-pulse-muted hover:text-white py-2.5 rounded-xl transition-colors font-medium"
        >
          {nudgeLoading ? '⏳' : '⚡'} Nudge Me
        </button>
        <button
          onClick={() => onComplete(task.id)}
          className="flex-1 text-sm bg-pulse-green/15 hover:bg-pulse-green/30 text-pulse-green border border-pulse-green/30 py-2.5 rounded-xl transition-colors font-semibold"
        >
          ✓ Done
        </button>
      </div>
    </div>
  )
}
