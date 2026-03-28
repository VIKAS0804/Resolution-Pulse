'use client'

// =============================================================================
// FILE: app/dashboard/page.tsx
// PURPOSE: Main Pulse interface — 5 tabs.
//
// DATA SOURCE: Apple Health ONLY (appleHealthData.ts)
// Clair Health has been removed. Energy is derived from sleep metrics.
//
// NEW FEATURES IN THIS VERSION:
// - Auto-nudge polling loop (every 15 mins via shouldFireNudge())
// - Carry intelligence dialog (fires at carriedCount >= 3)
// - 3-day lookahead section in morning brief
// - Behavioral insights in weekly report tab
// =============================================================================

import { useEffect, useState, useCallback, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { STORAGE_KEYS } from '../../lib/types'
import type { NorthStars, Task, MorningBrief, NudgeMessage, CarryIntelligenceCheck } from '../../lib/types'
import {
  mockLastNightSleep,
  getCurrentEnergyData,
  getCurrentEnergyWindow,
  getDayCapacity,
  deriveEnergyFromSleep,
} from '../../data/appleHealthData'
import { getTodayEvents } from '../../data/mockCalendar'
import { getNextNudgeTarget, getTasksNeedingCarryCheck, carryTaskToTomorrow } from '../../lib/scheduler'
import EnergyCurveChart from '../../components/EnergyCurveChart'
import TaskCard from '../../components/TaskCard'
import CelebrationOverlay from '../../components/CelebrationOverlay'
import NorthStarsSidebar from '../../components/NorthStarsSidebar'
import WeeklyReport from '../../components/WeeklyReport'
import { loadDemoData } from '../../data/demoSeed'

type Tab = 'brief' | 'tasks' | 'energy' | 'stars' | 'report'

export default function DashboardPage() {
  const router = useRouter()
  const [northStars, setNorthStars] = useState<NorthStars | null>(null)
  const [tasks, setTasks] = useState<Task[]>([])
  const [brief, setBrief] = useState<MorningBrief | null>(null)
  const [briefLoading, setBriefLoading] = useState(false)
  const [nudge, setNudge] = useState<NudgeMessage | null>(null)
  const [nudgeLoading, setNudgeLoading] = useState(false)
  const [celebration, setCelebration] = useState<{ title: string; northStarText: string } | null>(null)
  const [activeTab, setActiveTab] = useState<Tab>('brief')
  const [carryCheck, setCarryCheck] = useState<CarryIntelligenceCheck | null>(null)
  const [carryCheckTask, setCarryCheckTask] = useState<Task | null>(null)
  const nudgePollRef = useRef<NodeJS.Timeout | null>(null)

  const currentHour = new Date().getHours()
  const energyNow = getCurrentEnergyData(mockLastNightSleep)
  const energyWindow = getCurrentEnergyWindow(mockLastNightSleep)
  const dayCapacity = getDayCapacity(mockLastNightSleep)
  const calendarEvents = getTodayEvents()

  // ── Load from localStorage ──────────────────────────────────────────────
  useEffect(() => {
    const ns = localStorage.getItem(STORAGE_KEYS.NORTH_STARS)
    if (!ns) { router.replace('/onboarding'); return }
    setNorthStars(JSON.parse(ns))

    const t = localStorage.getItem(STORAGE_KEYS.TASKS)
    if (t) setTasks(JSON.parse(t))

    const cachedBrief = localStorage.getItem(STORAGE_KEYS.MORNING_BRIEF)
    const briefDate = localStorage.getItem(STORAGE_KEYS.BRIEF_DATE)
    const today = new Date().toISOString().split('T')[0]
    if (cachedBrief && briefDate === today) setBrief(JSON.parse(cachedBrief))
  }, [router])

  // ── Auto-nudge polling (every 15 minutes) ───────────────────────────────
  // Implements DECISION 006: client-side polling instead of push notifications
  useEffect(() => {
    if (!northStars || tasks.length === 0) return

    const checkNudge = async () => {
      const lastNudgeTime = localStorage.getItem(STORAGE_KEYS.LAST_NUDGE_TIME)
      const target = getNextNudgeTarget(tasks, mockLastNightSleep, lastNudgeTime)
      if (target) {
        try {
          const res = await fetch('/api/nudge', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ northStars, task: target }),
          })
          const data = await res.json()
          if (data.nudge) {
            setNudge(data.nudge)
            localStorage.setItem(STORAGE_KEYS.LAST_NUDGE_TIME, new Date().toISOString())
          }
        } catch (e) { console.error('Auto-nudge failed', e) }
      }
    }

    // Check immediately on load, then every 15 minutes
    checkNudge()
    nudgePollRef.current = setInterval(checkNudge, 15 * 60 * 1000)
    return () => { if (nudgePollRef.current) clearInterval(nudgePollRef.current) }
  }, [northStars, tasks])

  // ── Carry intelligence check ────────────────────────────────────────────
  // Fires when tasks with carriedCount >= 3 are detected (DECISION 004)
  useEffect(() => {
    if (!northStars || tasks.length === 0) return
    const needsCheck = getTasksNeedingCarryCheck(tasks)
    if (needsCheck.length > 0 && !carryCheckTask) {
      setCarryCheckTask(needsCheck[0])
      fetch('/api/carry-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ northStars, task: needsCheck[0] }),
      })
        .then(r => r.json())
        .then(d => { if (d.check) setCarryCheck(d.check) })
        .catch(console.error)
    }
  }, [tasks, northStars, carryCheckTask])

  // ── Brief generation ────────────────────────────────────────────────────
  const fetchBrief = useCallback(async () => {
    if (!northStars) return
    setBriefLoading(true)
    try {
      const res = await fetch('/api/brief', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ northStars, tasks }),
      })
      const data = await res.json()
      setBrief(data.brief)
      localStorage.setItem(STORAGE_KEYS.MORNING_BRIEF, JSON.stringify(data.brief))
      localStorage.setItem(STORAGE_KEYS.BRIEF_DATE, new Date().toISOString().split('T')[0])
    } catch (e) { console.error('Brief failed', e) }
    setBriefLoading(false)
  }, [northStars, tasks])

  // ── Manual nudge ────────────────────────────────────────────────────────
  async function fetchNudge(task: Task) {
    if (!northStars) return
    setNudgeLoading(true)
    setNudge(null)
    try {
      const res = await fetch('/api/nudge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ northStars, task }),
      })
      const data = await res.json()
      setNudge(data.nudge)
      localStorage.setItem(STORAGE_KEYS.LAST_NUDGE_TIME, new Date().toISOString())
    } catch (e) { console.error('Nudge failed', e) }
    setNudgeLoading(false)
  }

  // ── Task completion ─────────────────────────────────────────────────────
  function completeTask(taskId: string) {
    const task = tasks.find(t => t.id === taskId)
    if (!task || !northStars) return
    const updated = tasks.map(t =>
      t.id === taskId
        ? { ...t, status: 'completed' as const, completedAt: new Date().toISOString() }
        : t
    )
    setTasks(updated)
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(updated))
    setCelebration({ title: task.title, northStarText: northStars[task.northStarKey as keyof NorthStars] })
    setNudge(null)
  }

  // ── Carry check actions ─────────────────────────────────────────────────
  function handleCarryAction(action: 'keep' | 'reschedule' | 'delete', newDeadline?: string) {
    if (!carryCheckTask) return
    let updated: Task[]
    if (action === 'delete') {
      updated = tasks.filter(t => t.id !== carryCheckTask.id)
    } else if (action === 'reschedule' && newDeadline) {
      updated = tasks.map(t => t.id === carryCheckTask.id
        ? { ...t, deadline: newDeadline, carriedCount: 0, status: 'pending' as const }
        : t)
    } else {
      // keep — reset carry count
      updated = tasks.map(t => t.id === carryCheckTask.id
        ? { ...t, carriedCount: 0 }
        : t)
    }
    setTasks(updated)
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(updated))
    setCarryCheck(null)
    setCarryCheckTask(null)
  }

  const pendingTasks = tasks.filter(t => t.status === 'pending' || t.status === 'carried')
  const completedTasks = tasks.filter(t => t.status === 'completed')

  if (!northStars) return null

  const TABS: { id: Tab; label: string; emoji: string }[] = [
    { id: 'brief', label: 'Brief', emoji: '🌅' },
    { id: 'tasks', label: 'Tasks', emoji: '✅' },
    { id: 'energy', label: 'Energy', emoji: '⚡' },
    { id: 'stars', label: 'Stars', emoji: '🔭' },
    { id: 'report', label: 'Report', emoji: '📊' },
  ]

  return (
    <div className="min-h-screen bg-pulse-bg">

      {/* ── Celebration overlay ── */}
      {celebration && (
        <CelebrationOverlay
          taskTitle={celebration.title}
          northStarText={celebration.northStarText}
          onDismiss={() => setCelebration(null)}
        />
      )}

      {/* ── Carry Intelligence Dialog ── */}
      {carryCheck && carryCheckTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4">
          <div className="bg-pulse-card border border-pulse-border rounded-2xl p-6 max-w-sm w-full slide-up">
            <p className="text-xs text-pulse-yellow font-bold uppercase tracking-wider mb-2">
              🧠 Carry Intelligence
            </p>
            <p className="font-semibold mb-1">"{carryCheckTask.title}"</p>
            <p className="text-xs text-pulse-muted mb-4">
              You've carried this {carryCheckTask.carriedCount} times. Is this still real?
            </p>
            {carryCheck.reasoning && (
              <p className="text-xs text-pulse-text bg-pulse-bg rounded-xl px-3 py-2 mb-4">
                💡 {carryCheck.reasoning}
              </p>
            )}
            <div className="space-y-2">
              <button
                onClick={() => handleCarryAction('keep')}
                className="w-full bg-pulse-green/20 hover:bg-pulse-green/30 text-pulse-green border border-pulse-green/30 py-2.5 rounded-xl text-sm font-medium transition-colors"
              >
                ✓ Keep it — I'll do it today
              </button>
              {carryCheck.newDeadline && (
                <button
                  onClick={() => handleCarryAction('reschedule', carryCheck.newDeadline)}
                  className="w-full bg-pulse-yellow/20 hover:bg-pulse-yellow/30 text-pulse-yellow border border-pulse-yellow/30 py-2.5 rounded-xl text-sm font-medium transition-colors"
                >
                  📅 Reschedule to {carryCheck.newDeadline}
                </button>
              )}
              <button
                onClick={() => handleCarryAction('delete')}
                className="w-full bg-pulse-red/20 hover:bg-pulse-red/30 text-pulse-red border border-pulse-red/30 py-2.5 rounded-xl text-sm font-medium transition-colors"
              >
                🗑️ Delete — no longer relevant
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Header ── */}
      <header className="sticky top-0 z-40 bg-pulse-bg/95 backdrop-blur border-b border-pulse-border px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-pulse-accent pulse-glow flex items-center justify-center text-base">🫀</div>
          <div>
            <span className="font-bold text-sm">Pulse</span>
            <span className="text-pulse-muted text-xs ml-2">Hey, {northStars.name} 👋</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {/* Day capacity + energy badge */}
          <div className="flex items-center gap-1.5 bg-pulse-card border border-pulse-border rounded-full px-3 py-1">
            <div className={`w-1.5 h-1.5 rounded-full ${
              energyNow.energyLevel > 70 ? 'bg-pulse-green' :
              energyNow.energyLevel > 40 ? 'bg-pulse-yellow' : 'bg-pulse-red'
            }`} />
            <span className="text-xs text-pulse-muted hidden sm:block">{energyWindow.name}</span>
            <span className="text-xs font-bold">{energyNow.energyLevel}%</span>
          </div>
          <button
            onClick={() => router.push('/tasks')}
            className="text-xs bg-pulse-accent hover:bg-violet-600 text-white px-3 py-1.5 rounded-lg transition-colors font-medium"
          >
            + Task
          </button>
        </div>
      </header>

      {/* ── Auto / Manual Nudge banner ── */}
      {nudge && (
        <div className="mx-3 mt-3 bg-pulse-card border-2 border-pulse-red nudge-pulse rounded-2xl p-4 slide-up relative">
          <button onClick={() => setNudge(null)} className="absolute top-3 right-3 text-pulse-muted hover:text-white text-xl leading-none">×</button>
          <p className="text-xs font-bold text-pulse-red uppercase tracking-wider mb-2">⚡ Pulse says</p>
          <p className="text-sm text-pulse-text font-medium leading-relaxed pr-6">{nudge.message}</p>
          <p className="text-xs text-pulse-muted mt-2 pt-2 border-t border-pulse-border">{nudge.northStarConnection}</p>
        </div>
      )}

      {/* ── Tab bar ── */}
      <div className="flex border-b border-pulse-border px-2 overflow-x-auto">
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-1.5 py-3 px-3 text-xs font-medium whitespace-nowrap transition-colors border-b-2 -mb-px shrink-0 ${
              activeTab === tab.id
                ? 'border-pulse-accent text-pulse-accentLight'
                : 'border-transparent text-pulse-muted hover:text-pulse-text'
            }`}
          >
            <span>{tab.emoji}</span>
            <span>{tab.label}</span>
            {tab.id === 'tasks' && pendingTasks.length > 0 && (
              <span className="bg-pulse-accent text-white text-xs rounded-full w-4 h-4 flex items-center justify-center font-bold">
                {pendingTasks.length}
              </span>
            )}
          </button>
        ))}
      </div>

      <main className="max-w-xl mx-auto px-3 py-4 space-y-4 pb-24">

        {/* ═══════════════════════════════════════
            TAB: MORNING BRIEF
        ═══════════════════════════════════════ */}
        {activeTab === 'brief' && (
          <div className="space-y-4">

            {/* Day capacity hero */}
            <div className={`rounded-2xl p-5 border ${
              dayCapacity.label === 'Exceptional' || dayCapacity.label === 'Strong'
                ? 'bg-pulse-green/10 border-pulse-green/30'
                : dayCapacity.label === 'Low' || dayCapacity.label === 'Recovery Day'
                ? 'bg-pulse-red/10 border-pulse-red/30'
                : 'bg-pulse-card border-pulse-border'
            }`}>
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="text-xs text-pulse-muted uppercase tracking-wider">Today's Capacity — Apple Health</p>
                  <p className="text-2xl font-bold mt-1">{dayCapacity.label}</p>
                  <p className="text-xs text-pulse-muted mt-1">{dayCapacity.headline}</p>
                </div>
                <div className="text-4xl font-bold text-pulse-accentLight">{dayCapacity.score}</div>
              </div>
              {/* Sleep stats row */}
              <div className="grid grid-cols-4 gap-2 mt-3">
                {[
                  { label: 'Sleep Score', value: mockLastNightSleep.sleepScore, unit: '/100', color: mockLastNightSleep.sleepScore > 70 ? 'text-pulse-green' : 'text-pulse-yellow' },
                  { label: 'Hours', value: mockLastNightSleep.hoursSlept, unit: 'h', color: 'text-pulse-text' },
                  { label: 'HRV', value: mockLastNightSleep.hrv, unit: 'ms', color: 'text-pulse-accentLight' },
                  { label: 'Deep Sleep', value: mockLastNightSleep.deepSleepPercent, unit: '%', color: 'text-pulse-text' },
                ].map(stat => (
                  <div key={stat.label} className="text-center">
                    <p className={`text-lg font-bold ${stat.color}`}>{stat.value}<span className="text-xs text-pulse-muted">{stat.unit}</span></p>
                    <p className="text-xs text-pulse-muted mt-0.5">{stat.label}</p>
                  </div>
                ))}
              </div>
              {/* Warnings */}
              {dayCapacity.warnings.length > 0 && (
                <div className="mt-3 space-y-1">
                  {dayCapacity.warnings.map((w, i) => (
                    <p key={i} className="text-xs text-pulse-yellow">⚠️ {w}</p>
                  ))}
                </div>
              )}
            </div>

            {/* Fixed calendar events */}
            {calendarEvents.filter(e => e.isFixed).length > 0 && (
              <div className="bg-pulse-card border border-pulse-border rounded-2xl p-5">
                <p className="text-xs text-pulse-muted uppercase tracking-wider mb-3">📅 Fixed Today — Pulse Won't Move These</p>
                <div className="space-y-2">
                  {calendarEvents.filter(e => e.isFixed).map(event => (
                    <div key={event.id} className="flex items-center gap-3 bg-pulse-bg rounded-xl px-3 py-2">
                      <span className="text-xs text-pulse-muted w-24 shrink-0">{event.startTime} – {event.endTime}</span>
                      <span className="text-sm font-medium flex-1 truncate">{event.title}</span>
                      <span className="text-xs text-pulse-red">🔒</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Morning Brief card */}
            {!brief ? (
              <div className="bg-pulse-card border border-pulse-border rounded-2xl p-8 text-center">
                <div className="text-5xl mb-4">🌅</div>
                <p className="text-pulse-muted mb-1">Good morning, {northStars.name}.</p>
                <p className="text-xs text-pulse-muted mb-5">Pulse has analyzed your sleep and calendar.</p>
                <button
                  onClick={fetchBrief}
                  disabled={briefLoading}
                  className="bg-pulse-accent hover:bg-violet-600 disabled:opacity-50 text-white font-semibold px-6 py-3 rounded-xl transition-colors pulse-glow"
                >
                  {briefLoading ? '⏳ Pulse is thinking...' : '🌅 Generate My Brief'}
                </button>
              </div>
            ) : (
              <div className="bg-pulse-card border border-pulse-border rounded-2xl p-5 space-y-4 slide-up">
                <p className="text-base font-semibold leading-snug">{brief.greeting}</p>
                <div className="space-y-3">
                  <Row emoji="😴" label="Sleep" text={brief.sleepSummary} />
                  <Row emoji="⚡" label="Energy" text={brief.energyForecast} />
                </div>
                {/* Top task */}
                <div className="bg-pulse-accent/10 border border-pulse-accent/30 rounded-xl p-4">
                  <p className="text-xs text-pulse-accentLight font-bold uppercase tracking-wider mb-1.5">Start With This</p>
                  <p className="font-semibold text-sm">{brief.topTask}</p>
                </div>
                {/* Stakes */}
                <div className="bg-pulse-red/10 border border-pulse-red/30 rounded-xl p-4">
                  <p className="text-xs text-pulse-red font-bold uppercase tracking-wider mb-1.5">What's at Stake</p>
                  <p className="text-sm">{brief.consequence}</p>
                </div>
                {/* Schedule */}
                {brief.scheduledBlocks?.length > 0 && (
                  <div>
                    <p className="text-xs text-pulse-muted uppercase tracking-wider mb-2">Today's Schedule</p>
                    <div className="space-y-1.5">
                      {brief.scheduledBlocks.map((block, i) => (
                        <div key={i} className="flex items-center gap-3 bg-pulse-bg rounded-xl px-3 py-2.5">
                          <span className="text-xs text-pulse-muted w-28 shrink-0">{block.startTime} – {block.endTime}</span>
                          <span className="text-sm flex-1">{block.label}</span>
                          {block.isFixed && <span className="text-xs text-pulse-red">🔒</span>}
                          <div className={`w-2 h-2 rounded-full shrink-0 ${
                            block.energyRequired > 70 ? 'bg-pulse-green' :
                            block.energyRequired > 40 ? 'bg-pulse-yellow' : 'bg-pulse-red'
                          }`} />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {/* 3-day lookahead — DECISION 005 */}
                {brief.lookahead?.length > 0 && (
                  <div>
                    <p className="text-xs text-pulse-muted uppercase tracking-wider mb-2">🔭 3-Day Prep</p>
                    <div className="space-y-2">
                      {brief.lookahead.map((entry, i) => (
                        <div key={i} className="bg-pulse-bg border border-pulse-border rounded-xl px-3 py-2.5">
                          <p className="text-xs text-pulse-accentLight font-medium">Due {entry.targetDate}</p>
                          <p className="text-sm mt-0.5">{entry.prepAction}</p>
                          <p className="text-xs text-pulse-muted mt-0.5">{entry.reasoning}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {brief.warnings?.map((w, i) => (
                  <p key={i} className="text-xs text-pulse-yellow">⚠️ {w}</p>
                ))}
                <button onClick={fetchBrief} disabled={briefLoading} className="text-xs text-pulse-muted hover:text-pulse-text transition-colors">
                  {briefLoading ? '⏳ Regenerating...' : '↻ Regenerate'}
                </button>
              </div>
            )}

            {/* Demo loader */}
            <button
              onClick={() => { loadDemoData(); window.location.reload() }}
              className="w-full text-xs text-pulse-muted hover:text-pulse-accentLight transition-colors py-2 border border-dashed border-pulse-border rounded-xl"
            >
              🧪 Load Demo Data
            </button>
          </div>
        )}

        {/* ═══════════════════════════════════════
            TAB: TASKS
        ═══════════════════════════════════════ */}
        {activeTab === 'tasks' && (
          <div className="space-y-3">
            {pendingTasks.length === 0 ? (
              <div className="text-center py-16">
                <div className="text-4xl mb-3">🎯</div>
                <p className="text-pulse-muted mb-4">No pending tasks — add some!</p>
                <button onClick={() => router.push('/tasks')} className="bg-pulse-accent text-white px-5 py-2.5 rounded-xl text-sm font-medium">
                  + Add Task
                </button>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between">
                  <p className="text-xs text-pulse-muted">{pendingTasks.length} pending</p>
                  <button onClick={() => router.push('/tasks')} className="text-xs text-pulse-accentLight">+ Add Task</button>
                </div>
                {pendingTasks.map(task => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    northStars={northStars}
                    onNudge={fetchNudge}
                    onComplete={completeTask}
                    nudgeLoading={nudgeLoading}
                  />
                ))}
              </>
            )}
            {completedTasks.length > 0 && (
              <div className="pt-2">
                <p className="text-xs text-pulse-muted uppercase tracking-wider mb-2">Completed ({completedTasks.length})</p>
                {completedTasks.map(t => (
                  <div key={t.id} className="flex items-center gap-3 py-2 opacity-40">
                    <span className="text-pulse-green text-sm">✓</span>
                    <span className="text-sm line-through text-pulse-muted">{t.title}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ═══════════════════════════════════════
            TAB: ENERGY (Apple Health only — no Clair)
        ═══════════════════════════════════════ */}
        {activeTab === 'energy' && (
          <div className="space-y-4">
            <EnergyCurveChart currentHour={currentHour} />

            {/* Current state */}
            <div className="bg-pulse-card border border-pulse-border rounded-2xl p-5">
              <p className="text-xs text-pulse-muted uppercase tracking-wider mb-3">
                Right Now — {new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
              </p>
              <div className="grid grid-cols-3 gap-3 mb-4">
                {[
                  { label: 'Energy', value: energyNow.energyLevel, color: 'text-pulse-green' },
                  { label: 'Focus', value: energyNow.focusCapacity, color: 'text-pulse-accentLight' },
                  { label: 'Mood', value: energyNow.mood, color: 'text-pulse-yellow' },
                ].map(s => (
                  <div key={s.label} className="text-center bg-pulse-bg rounded-xl p-3">
                    <p className={`text-xl font-bold ${s.color}`}>{s.value}%</p>
                    <p className="text-xs text-pulse-muted mt-1">{s.label}</p>
                  </div>
                ))}
              </div>
              <div className="bg-pulse-accent/10 border border-pulse-accent/20 rounded-xl px-4 py-2.5">
                <p className="text-xs font-bold text-pulse-accentLight uppercase tracking-wider">{energyWindow.name}</p>
                <p className="text-xs text-pulse-muted mt-0.5">{energyWindow.description}</p>
              </div>
            </div>

            {/* Apple Health sleep breakdown */}
            <div className="bg-pulse-card border border-pulse-border rounded-2xl p-5">
              <p className="text-xs text-pulse-muted uppercase tracking-wider mb-3">Apple Health — Sleep Breakdown</p>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { label: 'HRV', value: `${mockLastNightSleep.hrv}ms`, desc: 'Recovery quality', color: 'text-pulse-accentLight' },
                  { label: 'Deep Sleep', value: `${mockLastNightSleep.deepSleepPercent}%`, desc: 'Cognitive restoration', color: 'text-blue-400' },
                  { label: 'REM Sleep', value: `${mockLastNightSleep.remPercent}%`, desc: 'Creativity + memory', color: 'text-pink-400' },
                  { label: 'Resting HR', value: `${mockLastNightSleep.heartRateAvg}bpm`, desc: 'Cardiac recovery', color: 'text-pulse-green' },
                ].map(s => (
                  <div key={s.label} className="bg-pulse-bg rounded-xl p-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-pulse-muted">{s.label}</span>
                      <span className={`text-sm font-bold ${s.color}`}>{s.value}</span>
                    </div>
                    <p className="text-xs text-pulse-muted mt-1 opacity-60">{s.desc}</p>
                  </div>
                ))}
              </div>
              <p className="text-xs text-pulse-muted mt-3 italic text-center">
                Energy curve derived from Apple Health metrics using chronobiology model
              </p>
            </div>
          </div>
        )}

        {/* ═══════════════════════════════════════
            TAB: NORTH STARS
        ═══════════════════════════════════════ */}
        {activeTab === 'stars' && (
          <div className="space-y-4">
            <NorthStarsSidebar northStars={northStars} />
            <button
              onClick={() => {
                Object.values(STORAGE_KEYS).forEach(k => localStorage.removeItem(k))
                router.replace('/onboarding')
              }}
              className="text-xs text-pulse-muted hover:text-pulse-red transition-colors w-full text-center py-3 border border-dashed border-pulse-border rounded-xl"
            >
              Reset North Stars & Start Over
            </button>
          </div>
        )}

        {/* ═══════════════════════════════════════
            TAB: WEEKLY REPORT
        ═══════════════════════════════════════ */}
        {activeTab === 'report' && (
          <div className="space-y-4">
            <WeeklyReport tasks={tasks} northStars={northStars} />
          </div>
        )}

      </main>
    </div>
  )
}

function Row({ emoji, label, text }: { emoji: string; label: string; text: string }) {
  return (
    <div className="flex gap-3">
      <span className="text-lg shrink-0">{emoji}</span>
      <div>
        <p className="text-xs text-pulse-muted font-semibold uppercase tracking-wider">{label}</p>
        <p className="text-sm text-pulse-text mt-0.5 leading-relaxed">{text}</p>
      </div>
    </div>
  )
}
