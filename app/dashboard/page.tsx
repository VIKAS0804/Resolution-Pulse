'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { STORAGE_KEYS } from '../../lib/types'
import type { NorthStars, Task, MorningBrief, NudgeMessage } from '../../lib/types'
import { mockSleepData, getCurrentHormoneData, getEnergyWindow } from '../../data/mockBioData'
import { getTodayEvents } from '../../data/mockCalendar'
import EnergyCurveChart from '../../components/EnergyCurveChart'
import TaskCard from '../../components/TaskCard'
import CelebrationOverlay from '../../components/CelebrationOverlay'
import NorthStarsSidebar from '../../components/NorthStarsSidebar'
import WeeklyReport from '../../components/WeeklyReport'
import { loadDemoData } from '../../data/demoSeed'

// ─────────────────────────────────────────────
// DASHBOARD — Main Pulse interface
// Tabs: Morning Brief | Tasks | Energy | Stars | Report
// ─────────────────────────────────────────────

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
  const [currentHour] = useState(new Date().getHours())

  const hormoneNow = getCurrentHormoneData()
  const energyWindow = getEnergyWindow(currentHour)
  const calendarEvents = getTodayEvents()

  // Load from localStorage
  useEffect(() => {
    const ns = localStorage.getItem(STORAGE_KEYS.NORTH_STARS)
    if (!ns) { router.replace('/onboarding'); return }
    setNorthStars(JSON.parse(ns))

    const t = localStorage.getItem(STORAGE_KEYS.TASKS)
    if (t) setTasks(JSON.parse(t))

    const cachedBrief = localStorage.getItem(STORAGE_KEYS.MORNING_BRIEF)
    const briefDate = localStorage.getItem(STORAGE_KEYS.BRIEF_DATE)
    const today = new Date().toISOString().split('T')[0]
    if (cachedBrief && briefDate === today) {
      setBrief(JSON.parse(cachedBrief))
    }
  }, [router])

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
    } catch (e) { console.error(e) }
    setBriefLoading(false)
  }, [northStars, tasks])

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
    } catch (e) { console.error(e) }
    setNudgeLoading(false)
  }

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
    setCelebration({
      title: task.title,
      northStarText: northStars[task.northStarKey as keyof NorthStars],
    })
    setNudge(null)
  }

  function handleLoadDemo() {
    loadDemoData()
    window.location.reload()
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
      {/* Celebration overlay */}
      {celebration && (
        <CelebrationOverlay
          taskTitle={celebration.title}
          northStarText={celebration.northStarText}
          onDismiss={() => setCelebration(null)}
        />
      )}

      {/* Header */}
      <header className="sticky top-0 z-40 bg-pulse-bg/95 backdrop-blur border-b border-pulse-border px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-pulse-accent pulse-glow flex items-center justify-center text-base">🫀</div>
          <div>
            <span className="font-bold text-sm">Pulse</span>
            <span className="text-pulse-muted text-xs ml-2">Hey, {northStars.name} 👋</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {/* Energy badge */}
          <div className="flex items-center gap-1.5 bg-pulse-card border border-pulse-border rounded-full px-3 py-1">
            <div className={`w-1.5 h-1.5 rounded-full ${
              hormoneNow.energyLevel > 70 ? 'bg-pulse-green' :
              hormoneNow.energyLevel > 40 ? 'bg-pulse-yellow' : 'bg-pulse-red'
            }`} />
            <span className="text-xs text-pulse-muted hidden sm:block">{energyWindow}</span>
            <span className="text-xs font-bold">{hormoneNow.energyLevel}%</span>
          </div>
          <button
            onClick={() => router.push('/tasks')}
            className="text-xs bg-pulse-accent hover:bg-violet-600 text-white px-3 py-1.5 rounded-lg transition-colors font-medium"
          >
            + Task
          </button>
        </div>
      </header>

      {/* Nudge banner */}
      {nudge && (
        <div className="mx-3 mt-3 bg-pulse-card border-2 border-pulse-red nudge-pulse rounded-2xl p-4 slide-up relative">
          <button
            onClick={() => setNudge(null)}
            className="absolute top-3 right-3 text-pulse-muted hover:text-white text-xl leading-none"
          >×</button>
          <p className="text-xs font-bold text-pulse-red uppercase tracking-wider mb-2">⚡ Pulse says</p>
          <p className="text-sm text-pulse-text font-medium leading-relaxed pr-6">{nudge.message}</p>
          <p className="text-xs text-pulse-muted mt-2 pt-2 border-t border-pulse-border">{nudge.northStarConnection}</p>
        </div>
      )}

      {/* Tab bar */}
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

        {/* ── MORNING BRIEF TAB ── */}
        {activeTab === 'brief' && (
          <div className="space-y-4">
            {/* Sleep stats */}
            <div className="bg-pulse-card border border-pulse-border rounded-2xl p-5">
              <p className="text-xs text-pulse-muted uppercase tracking-wider mb-3 flex items-center gap-2">
                <span>😴</span> Last Night — Apple Health
              </p>
              <div className="grid grid-cols-4 gap-2">
                {[
                  { label: 'Score', value: mockSleepData.sleepScore, unit: '/100', color: mockSleepData.sleepScore > 70 ? 'text-pulse-green' : 'text-pulse-yellow' },
                  { label: 'Hours', value: mockSleepData.hoursSlept, unit: 'h', color: 'text-pulse-text' },
                  { label: 'HRV', value: mockSleepData.hrv, unit: 'ms', color: 'text-pulse-accentLight' },
                  { label: 'Deep', value: mockSleepData.deepSleepPercent, unit: '%', color: 'text-pulse-text' },
                ].map(stat => (
                  <div key={stat.label} className="text-center">
                    <p className={`text-lg font-bold ${stat.color}`}>
                      {stat.value}<span className="text-xs text-pulse-muted">{stat.unit}</span>
                    </p>
                    <p className="text-xs text-pulse-muted mt-0.5">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Today's calendar */}
            {calendarEvents.length > 0 && (
              <div className="bg-pulse-card border border-pulse-border rounded-2xl p-5">
                <p className="text-xs text-pulse-muted uppercase tracking-wider mb-3 flex items-center gap-2">
                  <span>📅</span> Fixed Today (Cannot Move)
                </p>
                <div className="space-y-2">
                  {calendarEvents.map(event => (
                    <div key={event.id} className="flex items-center gap-3 bg-pulse-bg rounded-xl px-3 py-2">
                      <span className="text-xs text-pulse-muted w-20 shrink-0">
                        {event.startTime} – {event.endTime}
                      </span>
                      <span className="text-sm font-medium flex-1 truncate">{event.title}</span>
                      <span className="text-xs text-pulse-red">🔒</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Brief card */}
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
                    <p className="text-xs text-pulse-muted uppercase tracking-wider mb-2">Pulse Schedule</p>
                    <div className="space-y-1.5">
                      {brief.scheduledBlocks.map((block, i) => (
                        <div key={i} className="flex items-center gap-3 bg-pulse-bg rounded-xl px-3 py-2.5">
                          <span className="text-xs text-pulse-muted w-28 shrink-0">
                            {block.startTime} – {block.endTime}
                          </span>
                          <span className="text-sm flex-1">{block.label}</span>
                          <div className={`w-2 h-2 rounded-full shrink-0 ${
                            block.energyRequired > 70 ? 'bg-pulse-green' :
                            block.energyRequired > 40 ? 'bg-pulse-yellow' : 'bg-pulse-red'
                          }`} />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {brief.warnings?.map((w, i) => (
                  <p key={i} className="text-xs text-pulse-yellow">⚠️ {w}</p>
                ))}

                <button onClick={fetchBrief} disabled={briefLoading} className="text-xs text-pulse-muted hover:text-pulse-text transition-colors">
                  {briefLoading ? '⏳ Regenerating...' : '↻ Regenerate brief'}
                </button>
              </div>
            )}

            {/* Demo loader — helpful for hackathon */}
            <button
              onClick={handleLoadDemo}
              className="w-full text-xs text-pulse-muted hover:text-pulse-accentLight transition-colors py-2 border border-dashed border-pulse-border rounded-xl"
            >
              🧪 Load Demo Data
            </button>
          </div>
        )}

        {/* ── TASKS TAB ── */}
        {activeTab === 'tasks' && (
          <div className="space-y-3">
            {pendingTasks.length === 0 ? (
              <div className="text-center py-16">
                <div className="text-4xl mb-3">🎯</div>
                <p className="text-pulse-muted mb-4">No pending tasks — add some!</p>
                <button
                  onClick={() => router.push('/tasks')}
                  className="bg-pulse-accent text-white px-5 py-2.5 rounded-xl text-sm font-medium"
                >
                  + Add Task
                </button>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between">
                  <p className="text-xs text-pulse-muted">{pendingTasks.length} pending tasks</p>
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

        {/* ── ENERGY TAB ── */}
        {activeTab === 'energy' && (
          <div className="space-y-4">
            <EnergyCurveChart currentHour={currentHour} />

            {/* Current state */}
            <div className="bg-pulse-card border border-pulse-border rounded-2xl p-5">
              <p className="text-xs text-pulse-muted uppercase tracking-wider mb-3">Right Now — {new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</p>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: 'Energy', value: hormoneNow.energyLevel, color: 'text-pulse-green' },
                  { label: 'Focus', value: hormoneNow.focus, color: 'text-pulse-accentLight' },
                  { label: 'Mood', value: hormoneNow.mood, color: 'text-pulse-yellow' },
                ].map(s => (
                  <div key={s.label} className="text-center bg-pulse-bg rounded-xl p-3">
                    <p className={`text-xl font-bold ${s.color}`}>{s.value}%</p>
                    <p className="text-xs text-pulse-muted mt-1">{s.label}</p>
                  </div>
                ))}
              </div>
              <div className="mt-3 bg-pulse-accent/10 border border-pulse-accent/20 rounded-xl px-4 py-2.5">
                <p className="text-xs font-bold text-pulse-accentLight uppercase tracking-wider">{energyWindow}</p>
                <p className="text-xs text-pulse-muted mt-0.5">
                  {hormoneNow.energyLevel > 70
                    ? 'Your peak window. Do your hardest task now.'
                    : hormoneNow.energyLevel > 40
                    ? 'Moderate energy. Good for meetings and lighter tasks.'
                    : 'Low energy. Avoid deep work — rest or admin only.'}
                </p>
              </div>
            </div>

            {/* Clair data note */}
            <div className="bg-pulse-card border border-pulse-border rounded-2xl p-5">
              <p className="text-xs text-pulse-muted uppercase tracking-wider mb-2">Clair Health — Hormone Data</p>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { label: 'Testosterone', value: hormoneNow.testosterone, color: 'text-blue-400' },
                  { label: 'Cortisol', value: hormoneNow.cortisol, color: 'text-pulse-yellow' },
                  { label: 'Creativity', value: hormoneNow.creativity, color: 'text-pink-400' },
                  { label: 'Focus', value: hormoneNow.focus, color: 'text-pulse-accentLight' },
                ].map(s => (
                  <div key={s.label} className="bg-pulse-bg rounded-xl p-3 flex items-center justify-between">
                    <span className="text-xs text-pulse-muted">{s.label}</span>
                    <span className={`text-sm font-bold ${s.color}`}>{s.value}%</span>
                  </div>
                ))}
              </div>
              <p className="text-xs text-pulse-muted mt-3 italic">Simulated Clair Health wearable data</p>
            </div>
          </div>
        )}

        {/* ── NORTH STARS TAB ── */}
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

        {/* ── WEEKLY REPORT TAB ── */}
        {activeTab === 'report' && (
          <div className="space-y-4">
            <WeeklyReport tasks={tasks} northStars={northStars} />
          </div>
        )}
      </main>
    </div>
  )
}

// Helper component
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
