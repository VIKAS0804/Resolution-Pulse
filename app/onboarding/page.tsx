'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

// ─────────────────────────────────────────────
// ONBOARDING PAGE
// Collects the user's name and 5 North Stars.
// North Stars = the 5 goal horizons that drive EVERY
// nudge, schedule decision, and brief Pulse generates.
//
// Data saved to localStorage under key: pulse_north_stars
// Shape: { name, today, week, month, year, fiveYears }
// ─────────────────────────────────────────────

const STEPS = [
  {
    key: 'name',
    label: "What's your name?",
    placeholder: 'Vikas',
    emoji: '👋',
    hint: 'Pulse will use this to make every nudge personal.',
  },
  {
    key: 'today',
    label: "Today's North Star",
    placeholder: 'Submit my MLOps PR before lunch',
    emoji: '📅',
    hint: "The single most important thing you must do today.",
  },
  {
    key: 'week',
    label: "This Week's North Star",
    placeholder: 'Complete 20 LeetCode problems',
    emoji: '📆',
    hint: 'What does a successful week look like for you?',
  },
  {
    key: 'month',
    label: "This Month's North Star",
    placeholder: 'Land an internship interview at Google',
    emoji: '🗓️',
    hint: 'The milestone that matters most this month.',
  },
  {
    key: 'year',
    label: "This Year's North Star",
    placeholder: 'Get a full-time offer at a top tech company',
    emoji: '🎯',
    hint: 'Your big goal for 2026.',
  },
  {
    key: 'fiveYears',
    label: 'Your 5-Year North Star',
    placeholder: 'Be a Staff Engineer building systems at scale',
    emoji: '🔭',
    hint: 'Who do you want to become? Dream big — this drives everything.',
  },
]

export default function OnboardingPage() {
  const router = useRouter()
  const [step, setStep] = useState(0)
  const [values, setValues] = useState<Record<string, string>>({})
  const [input, setInput] = useState('')
  const [saving, setSaving] = useState(false)

  const current = STEPS[step]
  const isLast = step === STEPS.length - 1
  const progress = ((step) / STEPS.length) * 100

  function handleNext() {
    if (!input.trim()) return
    const updated = { ...values, [current.key]: input.trim() }
    setValues(updated)
    setInput('')

    if (isLast) {
      setSaving(true)
      // Save North Stars + name to localStorage
      localStorage.setItem('pulse_north_stars', JSON.stringify(updated))
      // Initialize empty task list
      if (!localStorage.getItem('pulse_tasks')) {
        localStorage.setItem('pulse_tasks', JSON.stringify([]))
      }
      setTimeout(() => router.replace('/dashboard'), 800)
    } else {
      setStep(step + 1)
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4">
      {/* Logo */}
      <div className="mb-12 text-center">
        <div className="w-14 h-14 rounded-full bg-pulse-accent pulse-glow mx-auto mb-3 flex items-center justify-center text-2xl">
          🫀
        </div>
        <h1 className="text-xl font-bold text-pulse-accentLight">Pulse</h1>
      </div>

      {/* Progress bar */}
      <div className="w-full max-w-md mb-8">
        <div className="h-1 bg-pulse-border rounded-full overflow-hidden">
          <div
            className="h-full bg-pulse-accent transition-all duration-500 rounded-full"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="text-pulse-muted text-xs mt-2 text-right">
          {step + 1} of {STEPS.length}
        </p>
      </div>

      {/* Card */}
      <div className="w-full max-w-md bg-pulse-card border border-pulse-border rounded-2xl p-8 slide-up">
        <div className="text-4xl mb-4">{current.emoji}</div>
        <h2 className="text-2xl font-bold mb-2">{current.label}</h2>
        <p className="text-pulse-muted text-sm mb-6">{current.hint}</p>

        <input
          autoFocus
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleNext()}
          placeholder={current.placeholder}
          className="w-full bg-pulse-bg border border-pulse-border rounded-xl px-4 py-3 text-pulse-text placeholder-pulse-muted focus:outline-none focus:border-pulse-accent transition-colors text-base"
        />

        <button
          onClick={handleNext}
          disabled={!input.trim() || saving}
          className="mt-4 w-full bg-pulse-accent hover:bg-violet-600 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl transition-colors"
        >
          {saving ? 'Setting up Pulse...' : isLast ? 'Launch Pulse 🚀' : 'Next →'}
        </button>
      </div>

      {/* Previously filled */}
      {step > 0 && (
        <div className="mt-6 w-full max-w-md space-y-2">
          {STEPS.slice(0, step).map(s => (
            <div key={s.key} className="flex items-center gap-3 bg-pulse-card border border-pulse-border rounded-xl px-4 py-2">
              <span className="text-lg">{s.emoji}</span>
              <div>
                <p className="text-xs text-pulse-muted">{s.label}</p>
                <p className="text-sm text-pulse-text font-medium">{values[s.key]}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
