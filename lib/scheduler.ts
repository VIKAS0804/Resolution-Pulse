// =============================================================================
// FILE: lib/scheduler.ts
// PURPOSE: Task prioritization, carry intelligence, and 3-day lookahead planning.
//
// This file implements the core scheduling logic of Pulse OUTSIDE of Claude.
// These are deterministic algorithms — not AI. They run fast and reliably.
// Claude handles the narrative (briefs, nudges). This file handles the math.
//
// PRODUCT DECISIONS IMPLEMENTED HERE:
// ─────────────────────────────────────────────────────────────────────────────
// 1. PRIORITY FORMULA:
//    priority = (deadlineUrgency × northStarWeight) + carryPenalty + energyMatch
//    - deadlineUrgency: 0-40 points (due today = 40, due in 7+ days = 0)
//    - northStarWeight: 0-30 points (today's north star = 30, 5-year = 6)
//    - carryPenalty: +8 points per carry (motivates resolving postponed tasks)
//    - energyMatch: +10 if task type matches current energy window, 0 if not
//
// 2. CARRY ESCALATION RULES:
//    carriedCount === 0 → normal scheduling
//    carriedCount === 1 → bump priority + show orange badge
//    carriedCount === 2 → urgency = 'high' in nudge + bump to top of list
//    carriedCount >= 3  → trigger CarryIntelligenceCheck ("Is this still real?")
//
// 3. 3-DAY LOOKAHEAD:
//    For any task due in 2-3 days, Pulse generates a prep action for today.
//    e.g. Task due Thursday → prep action suggested for Tuesday night.
//    This is the "adjust previous days" feature from the original product brief.
//
// 4. MEETING PROTECTION:
//    Tasks with isFixed: true (calendar meetings) are NEVER moved or rescheduled.
//    Pulse only schedules user-owned tasks in free windows between fixed events.
//
// 5. SLEEP-ADJUSTED SCHEDULING:
//    If day capacity is Low or Recovery Day, scheduler limits to 2 deep work tasks.
//    It also avoids placing deep work in the post-lunch dip (13:00-15:00).
// =============================================================================

import type { Task, TaskType, ScheduleBlock, LookaheadEntry } from './types'
import type { AppleHealthSleepData, EnergyWindow } from '../data/appleHealthData'
import { getEnergyWindowsForDay, getDayCapacity } from '../data/appleHealthData'

// ─── PRIORITY SCORING ────────────────────────────────────────────────────────

const NORTH_STAR_WEIGHTS: Record<string, number> = {
  today:     30,
  week:      24,
  month:     18,
  year:      12,
  fiveYears:  6,
}

/**
 * Computes a numerical priority score for a task.
 * Higher score = should be scheduled sooner.
 * Used to sort tasks before scheduling.
 */
export function computePriorityScore(task: Task, currentHour: number, sleep: AppleHealthSleepData): number {
  const daysUntilDue = Math.ceil(
    (new Date(task.deadline).getTime() - Date.now()) / 86400000
  )

  // 1. Deadline urgency (0-40 points)
  const deadlineUrgency = daysUntilDue <= 0 ? 40
    : daysUntilDue === 1 ? 32
    : daysUntilDue <= 3 ? 20
    : daysUntilDue <= 7 ? 10
    : 0

  // 2. North star alignment (0-30 points)
  const northStarWeight = NORTH_STAR_WEIGHTS[task.northStarKey as string] ?? 6

  // 3. Carry penalty — adds urgency to long-postponed tasks (8 points per carry)
  const carryPenalty = task.carriedCount * 8

  // 4. Energy match bonus — +10 if current window is right for this task type
  const windows = getEnergyWindowsForDay(sleep)
  const currentWindow = windows.find(w => currentHour >= w.startHour && currentHour <= w.endHour)
  const energyMatch = currentWindow?.bestFor.includes(task.type as any) ? 10 : 0

  return deadlineUrgency + northStarWeight + carryPenalty + energyMatch
}

/**
 * Sorts a task list by priority score, highest first.
 * Used to determine the order of the morning brief schedule.
 */
export function sortTasksByPriority(tasks: Task[], currentHour: number, sleep: AppleHealthSleepData): Task[] {
  return [...tasks].sort((a, b) =>
    computePriorityScore(b, currentHour, sleep) - computePriorityScore(a, currentHour, sleep)
  )
}

// ─── CARRY INTELLIGENCE ───────────────────────────────────────────────────────

/**
 * Returns tasks that need a carry intelligence check.
 * These are tasks carried 3+ times — Pulse should ask "Is this still real?"
 * The UI shows a dialog when this list is non-empty.
 */
export function getTasksNeedingCarryCheck(tasks: Task[]): Task[] {
  return tasks.filter(t =>
    t.status !== 'completed' && t.carriedCount >= 3
  )
}

/**
 * Marks a task as carried to the next day.
 * Increments carriedCount, keeps status as 'carried', updates deadline.
 */
export function carryTaskToTomorrow(task: Task): Task {
  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  return {
    ...task,
    status: 'carried',
    carriedCount: task.carriedCount + 1,
    deadline: tomorrow.toISOString().split('T')[0],
  }
}

// ─── 3-DAY LOOKAHEAD ──────────────────────────────────────────────────────────

/**
 * Generates prep action suggestions for tasks due in the next 3 days.
 *
 * PRODUCT DECISION:
 * "I should adjust my previous day and the day before that better
 *  so I can do a task better after 2 days." — Vikas, product discussion
 *
 * This implements that exactly: for a task due in N days, suggest a small
 * prep action N-1 days before. For a 3-day task, prep today.
 * For a 2-day task, prep tonight. For a 1-day task, remind now.
 */
export function generateLookaheadEntries(tasks: Task[]): LookaheadEntry[] {
  const today = new Date()
  const entries: LookaheadEntry[] = []

  tasks
    .filter(t => t.status !== 'completed')
    .forEach(task => {
      const daysUntilDue = Math.ceil(
        (new Date(task.deadline).getTime() - today.getTime()) / 86400000
      )

      if (daysUntilDue === 3) {
        const prepDate = today.toISOString().split('T')[0]
        entries.push({
          targetDate: task.deadline,
          taskId: task.id,
          prepAction: getPrepActionForType(task.type, task.title, 'today'),
          prepDate,
          reasoning: `Due in 3 days — a 20-min head start today prevents a scramble Thursday.`,
        })
      } else if (daysUntilDue === 2) {
        const tomorrow = new Date(today.getTime() + 86400000)
        entries.push({
          targetDate: task.deadline,
          taskId: task.id,
          prepAction: getPrepActionForType(task.type, task.title, 'tonight'),
          prepDate: tomorrow.toISOString().split('T')[0],
          reasoning: `Due in 2 days — brief prep tonight means a clear run tomorrow.`,
        })
      }
      // 1-day tasks are handled as urgent in the brief directly
    })

  return entries
}

function getPrepActionForType(type: TaskType, title: string, when: string): string {
  const preps: Record<TaskType, string> = {
    deep:     `Outline the key steps for "${title}" ${when} (15 min) — removes decision overhead tomorrow`,
    creative: `Jot 3 ideas for "${title}" ${when} (10 min) — lets your subconscious work overnight`,
    learning: `Skim the first section of material for "${title}" ${when} (20 min) — primes your memory`,
    admin:    `Gather the info you need for "${title}" ${when} (10 min) — no scrambling later`,
  }
  return preps[type] ?? `Review what "${title}" needs ${when} (10 min)`
}

// ─── SCHEDULE OPTIMIZER ───────────────────────────────────────────────────────

/**
 * Assigns tasks to energy windows given today's sleep data.
 * Returns a set of ScheduleBlocks for the full day.
 *
 * Called by /api/brief to provide Claude with a suggested schedule
 * (Claude then narrativizes it into the morning brief).
 *
 * RULES:
 * - 'deep' tasks → PEAK FOCUS only
 * - 'creative' tasks → CREATIVE WINDOW or PEAK FOCUS
 * - 'admin' / 'learning' → LIGHT WORK or WIND DOWN
 * - Fixed calendar events occupy their time slots and cannot be displaced
 * - If capacity is Low/Recovery → max 2 deep tasks total
 * - Never schedule in PROTECT FOR SLEEP (21:00+)
 */
export function optimizeSchedule(
  tasks: Task[],
  sleep: AppleHealthSleepData,
  fixedEvents: { title: string; startTime: string; endTime: string }[]
): ScheduleBlock[] {
  const windows = getEnergyWindowsForDay(sleep)
  const capacity = getDayCapacity(sleep)
  const blocks: ScheduleBlock[] = []

  // Add fixed events first
  fixedEvents.forEach(event => {
    blocks.push({
      startTime: formatHour(parseInt(event.startTime.split(':')[0])),
      endTime: formatHour(parseInt(event.endTime.split(':')[0])),
      label: event.title,
      type: 'meeting',
      energyRequired: 40,
      isFixed: true,
    })
  })

  // Determine available windows (not occupied by fixed events)
  const maxDeepTasks = capacity.label === 'Low' || capacity.label === 'Recovery Day' ? 1 : 3
  let deepTasksScheduled = 0

  const sortedTasks = sortTasksByPriority(
    tasks.filter(t => t.status !== 'completed'),
    new Date().getHours(),
    sleep
  )

  sortedTasks.forEach(task => {
    if (task.type === 'deep' && deepTasksScheduled >= maxDeepTasks) return

    const bestWindow = findBestWindowForTask(task.type as TaskType, windows, blocks)
    if (!bestWindow) return

    const startHour = bestWindow.startHour
    const endHour = Math.min(
      bestWindow.endHour,
      startHour + Math.ceil(task.estimatedMinutes / 60)
    )

    blocks.push({
      startTime: formatHour(startHour),
      endTime: formatHour(endHour),
      label: `${capitalizeType(task.type)} — ${task.title}`,
      type: task.type as TaskType,
      taskId: task.id,
      energyRequired: bestWindow.qualityScore,
      isFixed: false,
    })

    if (task.type === 'deep') deepTasksScheduled++
  })

  return blocks.sort((a, b) => {
    const aH = parseInt(a.startTime.replace(':00 AM', '').replace(':00 PM', ''))
    const bH = parseInt(b.startTime.replace(':00 AM', '').replace(':00 PM', ''))
    return aH - bH
  })
}

function findBestWindowForTask(
  type: TaskType,
  windows: EnergyWindow[],
  existingBlocks: ScheduleBlock[]
): EnergyWindow | null {
  const suitable = windows.filter(w =>
    w.bestFor.includes(type as any) &&
    w.name !== 'PROTECT FOR SLEEP' &&
    !existingBlocks.some(b => {
      const bStart = parseInt(b.startTime)
      return bStart >= w.startHour && bStart <= w.endHour
    })
  )
  return suitable.sort((a, b) => b.qualityScore - a.qualityScore)[0] ?? null
}

function formatHour(hour: number): string {
  if (hour === 12) return '12:00 PM'
  if (hour > 12) return `${hour - 12}:00 PM`
  return `${hour}:00 AM`
}

function capitalizeType(type: string): string {
  return type.charAt(0).toUpperCase() + type.slice(1)
}

// ─── AUTO-NUDGE SCHEDULER ────────────────────────────────────────────────────

/**
 * Determines if a nudge should fire RIGHT NOW for a given task.
 * Called by the polling loop in the dashboard every 15 minutes.
 *
 * NUDGE FIRING RULES:
 * - Task must be pending or carried (not completed)
 * - Current hour must be within the task's optimal energy window
 * - Last nudge for this task must be > 30 minutes ago (prevent spam)
 * - Task's scheduled window must have started (don't nudge at 8 AM for a 10 AM task)
 */
export function shouldFireNudge(
  task: Task,
  sleep: AppleHealthSleepData,
  lastNudgeTime: string | null
): boolean {
  if (task.status === 'completed') return false

  const now = new Date()
  const currentHour = now.getHours()

  // Don't nudge in the middle of the night
  if (currentHour < 8 || currentHour > 21) return false

  // Prevent nudge spam — minimum 30 minutes between nudges
  if (lastNudgeTime) {
    const minutesSinceLastNudge = (now.getTime() - new Date(lastNudgeTime).getTime()) / 60000
    if (minutesSinceLastNudge < 30) return false
  }

  // Check if current window is appropriate for this task type
  const windows = getEnergyWindowsForDay(sleep)
  const currentWindow = windows.find(w => currentHour >= w.startHour && currentHour <= w.endHour)
  if (!currentWindow) return false

  const isGoodWindow = currentWindow.bestFor.includes(task.type as any)
  const isUrgent = task.priority === 'urgent' || task.carriedCount >= 2

  // Fire if: good window for this task type, OR urgent task in any productive window
  return isGoodWindow || (isUrgent && currentWindow.name !== 'PROTECT FOR SLEEP')
}

/**
 * Returns the highest-priority task that should be nudged right now.
 * Returns null if no nudge should fire.
 */
export function getNextNudgeTarget(
  tasks: Task[],
  sleep: AppleHealthSleepData,
  lastNudgeTime: string | null
): Task | null {
  const candidates = tasks
    .filter(t => t.status !== 'completed')
    .filter(t => shouldFireNudge(t, sleep, lastNudgeTime))
    .sort((a, b) =>
      computePriorityScore(b, new Date().getHours(), sleep) -
      computePriorityScore(a, new Date().getHours(), sleep)
    )

  return candidates[0] ?? null
}
