'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { STORAGE_KEYS } from '../../lib/types'
import type { Task, NorthStars, TaskType, TaskPriority } from '../../lib/types'

// ─────────────────────────────────────────────
// TASKS PAGE — Add + manage tasks
//
// User fills in:
//   - Task title + description
//   - Which North Star it serves
//   - Type (deep / creative / admin / learning)
//   - Their time estimate
//   - Deadline
//
// Then Claude estimates time via /api/schedule
// and Pulse assigns the right energy window.
// ─────────────────────────────────────────────

const TASK_TYPES: { value: TaskType; label: string; emoji: string; desc: string }[] = [
  { value: 'deep', label: 'Deep Work', emoji: '🧠', desc: 'Coding, writing, hard problems' },
  { value: 'creative', label: 'Creative', emoji: '🎨', desc: 'Design, brainstorming, ideation' },
  { value: 'admin', label: 'Admin', emoji: '📋', desc: 'Emails, planning, meetings' },
  { value: 'learning', label: 'Learning', emoji: '📚', desc: 'Reading, courses, research' },
]

const NORTH_STAR_KEYS = ['today', 'week', 'month', 'year', 'fiveYears'] as const
const NORTH_STAR_LABELS: Record<string, string> = {
  today: '📅 Today',
  week: '📆 This Week',
  month: '🗓️ This Month',
  year: '🎯 This Year',
  fiveYears: '🔭 5-Year Vision',
}

export default function TasksPage() {
  const router = useRouter()
  const [northStars, setNorthStars] = useState<NorthStars | null>(null)
  const [tasks, setTasks] = useState<Task[]>([])
  const [estimating, setEstimating] = useState(false)
  const [aiEstimate, setAiEstimate] = useState<{ minutes: number; reasoning: string } | null>(null)
  const [saved, setSaved] = useState(false)

  const [form, setForm] = useState({
    title: '',
    description: '',
    northStarKey: 'today' as keyof NorthStars,
    type: 'deep' as TaskType,
    estimatedMinutes: 60,
    deadline: new Date().toISOString().split('T')[0],
    priority: 'medium' as TaskPriority,
  })

  useEffect(() => {
    const ns = localStorage.getItem(STORAGE_KEYS.NORTH_STARS)
    if (!ns) { router.replace('/onboarding'); return }
    setNorthStars(JSON.parse(ns))
    const t = localStorage.getItem(STORAGE_KEYS.TASKS)
    if (t) setTasks(JSON.parse(t))
  }, [router])

  async function getAIEstimate() {
    if (!form.title) return
    setEstimating(true)
    setAiEstimate(null)
    try {
      const res = await fetch('/api/schedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: form.title, description: form.description, type: form.type }),
      })
      const data = await res.json()
      setAiEstimate(data.estimate)
    } catch (e) {
      console.error('Estimate failed', e)
    }
    setEstimating(false)
  }

  function handleSave() {
    if (!form.title.trim()) return
    const newTask: Task = {
      id: `task_${Date.now()}_${Math.random().toString(36).slice(2)}`,
      title: form.title.trim(),
      description: form.description.trim(),
      northStarKey: form.northStarKey,
      type: form.type,
      priority: form.priority,
      status: 'pending',
      estimatedMinutes: form.estimatedMinutes,
      aiEstimatedMinutes: aiEstimate?.minutes,
      deadline: form.deadline,
      carriedCount: 0,
      createdAt: new Date().toISOString(),
    }
    const updated = [...tasks, newTask]
    setTasks(updated)
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(updated))
    setSaved(true)
    setTimeout(() => {
      setSaved(false)
      router.push('/dashboard')
    }, 1000)
  }

  if (!northStars) return null

  return (
    <div className="min-h-screen bg-pulse-bg">
      {/* Header */}
      <header className="border-b border-pulse-border px-6 py-4 flex items-center gap-4">
        <button onClick={() => router.back()} className="text-pulse-muted hover:text-white transition-colors">←</button>
        <div className="flex items-center gap-2">
          <span className="text-lg">✅</span>
          <h1 className="font-bold">Add Task</h1>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-6 space-y-5">

        {/* Title */}
        <div>
          <label className="text-xs text-pulse-muted uppercase tracking-wider mb-2 block">What needs to be done?</label>
          <input
            autoFocus
            type="text"
            value={form.title}
            onChange={e => setForm({ ...form, title: e.target.value })}
            placeholder="e.g. Submit MLOps PR"
            className="w-full bg-pulse-card border border-pulse-border rounded-xl px-4 py-3 text-pulse-text placeholder-pulse-muted focus:outline-none focus:border-pulse-accent transition-colors"
          />
        </div>

        {/* Description */}
        <div>
          <label className="text-xs text-pulse-muted uppercase tracking-wider mb-2 block">Details (optional)</label>
          <textarea
            value={form.description}
            onChange={e => setForm({ ...form, description: e.target.value })}
            placeholder="Any context that helps Pulse understand this task..."
            rows={2}
            className="w-full bg-pulse-card border border-pulse-border rounded-xl px-4 py-3 text-pulse-text placeholder-pulse-muted focus:outline-none focus:border-pulse-accent transition-colors resize-none"
          />
        </div>

        {/* Which North Star */}
        <div>
          <label className="text-xs text-pulse-muted uppercase tracking-wider mb-2 block">This task serves my...</label>
          <div className="grid grid-cols-1 gap-2">
            {NORTH_STAR_KEYS.map(key => (
              <button
                key={key}
                onClick={() => setForm({ ...form, northStarKey: key })}
                className={`text-left px-4 py-3 rounded-xl border transition-colors ${
                  form.northStarKey === key
                    ? 'border-pulse-accent bg-pulse-accent/10 text-pulse-accentLight'
                    : 'border-pulse-border bg-pulse-card text-pulse-muted hover:text-pulse-text'
                }`}
              >
                <span className="text-xs font-bold">{NORTH_STAR_LABELS[key]}</span>
                <p className="text-xs mt-0.5 opacity-70 truncate">{northStars[key]}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Task Type */}
        <div>
          <label className="text-xs text-pulse-muted uppercase tracking-wider mb-2 block">Type of work</label>
          <div className="grid grid-cols-2 gap-2">
            {TASK_TYPES.map(t => (
              <button
                key={t.value}
                onClick={() => setForm({ ...form, type: t.value })}
                className={`text-left px-4 py-3 rounded-xl border transition-colors ${
                  form.type === t.value
                    ? 'border-pulse-accent bg-pulse-accent/10'
                    : 'border-pulse-border bg-pulse-card'
                }`}
              >
                <span className="text-lg">{t.emoji}</span>
                <p className="text-sm font-medium mt-1">{t.label}</p>
                <p className="text-xs text-pulse-muted">{t.desc}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Time estimate */}
        <div>
          <label className="text-xs text-pulse-muted uppercase tracking-wider mb-2 block">Your time estimate</label>
          <div className="flex gap-2 items-center">
            <input
              type="number"
              value={form.estimatedMinutes}
              onChange={e => setForm({ ...form, estimatedMinutes: Number(e.target.value) })}
              min={5}
              max={480}
              step={5}
              className="w-24 bg-pulse-card border border-pulse-border rounded-xl px-4 py-3 text-pulse-text focus:outline-none focus:border-pulse-accent"
            />
            <span className="text-pulse-muted text-sm">minutes</span>
            <button
              onClick={getAIEstimate}
              disabled={!form.title || estimating}
              className="ml-auto text-xs bg-pulse-card border border-pulse-border hover:border-pulse-accent text-pulse-muted hover:text-pulse-accentLight px-3 py-2 rounded-xl transition-colors disabled:opacity-40"
            >
              {estimating ? 'Estimating...' : '🤖 AI Estimate'}
            </button>
          </div>
          {aiEstimate && (
            <div className="mt-2 bg-pulse-accent/10 border border-pulse-accent/30 rounded-xl px-4 py-3">
              <p className="text-xs text-pulse-accentLight font-bold">AI says: ~{aiEstimate.minutes} min</p>
              <p className="text-xs text-pulse-muted mt-1">{aiEstimate.reasoning}</p>
              <button
                onClick={() => setForm({ ...form, estimatedMinutes: aiEstimate.minutes })}
                className="text-xs text-pulse-accentLight mt-1 hover:underline"
              >
                Use AI estimate
              </button>
            </div>
          )}
        </div>

        {/* Deadline */}
        <div>
          <label className="text-xs text-pulse-muted uppercase tracking-wider mb-2 block">Deadline</label>
          <input
            type="date"
            value={form.deadline}
            onChange={e => setForm({ ...form, deadline: e.target.value })}
            className="w-full bg-pulse-card border border-pulse-border rounded-xl px-4 py-3 text-pulse-text focus:outline-none focus:border-pulse-accent transition-colors"
          />
        </div>

        {/* Save */}
        <button
          onClick={handleSave}
          disabled={!form.title.trim() || saved}
          className="w-full bg-pulse-accent hover:bg-violet-600 disabled:opacity-40 text-white font-bold py-4 rounded-xl transition-colors text-base"
        >
          {saved ? '✓ Task Added!' : 'Add to Pulse'}
        </button>
      </main>
    </div>
  )
}
