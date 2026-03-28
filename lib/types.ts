// =============================================================================
// FILE: lib/types.ts
// PURPOSE: Single source of truth for ALL TypeScript types in Pulse.
//
// RULES (enforced across the entire codebase):
// ─────────────────────────────────────────────────────────────────────────────
// 1. NEVER redefine a type inline in a component or API route.
//    Always import from this file.
// 2. NEVER hardcode localStorage key strings.
//    Always use STORAGE_KEYS constants defined at the bottom of this file.
// 3. When adding a new type, add a JSDoc comment explaining what it represents.
// 4. All IDs are strings (UUID format). Never use numeric IDs.
// 5. All dates are ISO strings. Never use Date objects in stored data.
//
// DATA SOURCE DECISIONS:
// ─────────────────────────────────────────────────────────────────────────────
// Biological data comes ONLY from Apple Health (HealthKit).
// Clair Health was evaluated and excluded. See data/appleHealthData.ts for
// the full decision log. The EnergyDataPoint type in appleHealthData.ts
// replaces any hormone-specific types that referenced Clair.
//
// PRODUCT DECISIONS ENCODED IN TYPES:
// ─────────────────────────────────────────────────────────────────────────────
// - Tasks have a `carriedCount` field. This is CRITICAL. When carriedCount >= 2,
//   the nudge system escalates urgency. When >= 3, Pulse asks if the task is
//   still real. This implements the accountability loop.
// - Tasks connect to a `northStarKey` — every task MUST serve a goal horizon.
//   This is enforced in the Add Task form and validated before saving.
// - Meetings are NEVER moved by Pulse (isFixed in CalendarEvent).
//   Only user-owned tasks are scheduled/rescheduled.
// - The 5 North Stars (today/week/month/year/fiveYears) are set at onboarding
//   and inform every Claude prompt. They are the soul of the product.
// =============================================================================

// ─── USER PROFILE ─────────────────────────────────────────────────────────────

/**
 * The user's 5 goal horizons + display name.
 * Set during onboarding. Every Claude prompt receives this in full.
 * Every nudge, brief, and celebration references the relevant horizon.
 *
 * KEY PRODUCT DECISION:
 * We use 5 fixed horizons (not free-form goals) because:
 * - Forces the user to think at multiple time scales simultaneously
 * - Creates a clear hierarchy: today serves week, week serves month, etc.
 * - Claude can reason about tradeoffs ("skip today = risk the year")
 * - Predictable structure makes prompt engineering reliable
 */
export interface NorthStars {
  name: string       // First name — used in every nudge and brief
  today: string      // Most important outcome for today
  week: string       // Most important outcome for this week
  month: string      // Most important milestone this month
  year: string       // Big goal for this year
  fiveYears: string  // Who you are becoming — the long horizon
}

// ─── TASKS ────────────────────────────────────────────────────────────────────

/** What kind of cognitive work this task requires. Determines which energy window it belongs in. */
export type TaskType = 'deep' | 'creative' | 'admin' | 'learning'

/** How urgently this task needs to happen. Factors into the priority formula. */
export type TaskPriority = 'urgent' | 'high' | 'medium' | 'low'

/** Lifecycle state of a task. */
export type TaskStatus = 'pending' | 'in_progress' | 'completed' | 'carried'

/**
 * A single task in Pulse.
 *
 * PRIORITY FORMULA (implemented in lib/scheduler.ts):
 *   priority = (deadlineUrgency × northStarAlignment) + carryPenalty + energyMatch
 *
 * CARRY ESCALATION RULES:
 *   carriedCount === 1 → show orange "Carried 1×" badge
 *   carriedCount === 2 → nudge urgency escalates to 'high'
 *   carriedCount >= 3  → Pulse asks "Is this still real?" before scheduling
 */
export interface Task {
  id: string                     // UUID — generated at creation
  title: string                  // What needs to be done (required)
  description?: string           // Optional context for Claude
  northStarKey: keyof NorthStars // Which goal horizon this serves (required — enforced in UI)
  type: TaskType                 // Determines energy window assignment
  priority: TaskPriority         // Overrides automatic priority when set by user
  status: TaskStatus             // Current lifecycle state
  estimatedMinutes: number       // User's time estimate
  aiEstimatedMinutes?: number    // Claude's time estimate (from /api/schedule)
  deadline: string               // ISO date string — required
  scheduledFor?: string          // ISO datetime — when Pulse placed this in the day
  completedAt?: string           // ISO datetime — set when status → completed
  carriedCount: number           // Times postponed to next day — drives escalation
  createdAt: string              // ISO datetime — set at creation
}

// ─── SCHEDULING ───────────────────────────────────────────────────────────────

/**
 * One time block in the day schedule.
 * Produced by Claude in the morning brief and by the schedule optimizer.
 * Calendar meetings also appear as ScheduleBlocks (type: 'meeting', isFixed: true).
 */
export interface ScheduleBlock {
  startTime: string                              // "9:00 AM"
  endTime: string                                // "11:00 AM"
  label: string                                  // "Deep Work — MLOps PR"
  type: TaskType | 'break' | 'meeting' | 'rest'
  taskId?: string                                // Links to Task.id if applicable
  energyRequired: number                         // 0–100 — must match window quality
  isFixed: boolean                               // true = cannot be moved (meetings)
}

/**
 * A 3-day lookahead plan entry.
 * Implements the product decision: "Pulse should plan 2-3 days ahead and tell
 * you what to do TODAY to be ready for work that's due later."
 */
export interface LookaheadEntry {
  targetDate: string      // ISO date — when the task is due
  taskId: string          // The future task
  prepAction: string      // What to do today to prepare e.g. "Read Chapter 4 tonight (20 min)"
  prepDate: string        // ISO date — when to do the prep action
  reasoning: string       // Why this prep helps
}

// ─── AI OUTPUTS ───────────────────────────────────────────────────────────────

/**
 * The morning brief — generated once per day by Claude.
 * Uses Apple Health sleep data + derived energy curve + tasks + north stars.
 * Cached in localStorage under STORAGE_KEYS.MORNING_BRIEF.
 */
export interface MorningBrief {
  greeting: string              // Personal opening using user's name
  sleepSummary: string          // What last night's sleep means for today
  energyForecast: string        // When the peak windows are and why
  topTask: string               // The ONE thing to start with — non-negotiable
  consequence: string           // What the user risks if they don't do topTask
  scheduledBlocks: ScheduleBlock[]  // Full optimized day schedule
  lookahead: LookaheadEntry[]   // Prep actions for the next 3 days
  warnings: string[]            // Specific things to avoid today based on sleep
  generatedAt: string           // ISO datetime
}

/**
 * A consequence nudge — the most emotionally powerful feature of Pulse.
 *
 * PRODUCT RULE: A nudge MUST:
 * 1. Use the user's actual name
 * 2. Name the specific task
 * 3. State a real consequence connected to their North Stars
 * 4. Be 2-3 sentences maximum
 * 5. Reference carry count if > 0
 *
 * A nudge MUST NOT:
 * - Be generic ("time to focus!")
 * - Use motivational fluff ("you've got this!")
 * - Be longer than 3 sentences
 */
export interface NudgeMessage {
  id: string
  userName: string
  taskTitle: string
  consequence: string           // What is at stake
  northStarConnection: string   // How this task connects to the big goal
  urgency: 'low' | 'medium' | 'high' | 'critical'
  message: string               // Full nudge text — must follow the rules above
  shouldEscalate: boolean       // true if Claude thinks the task needs immediate attention
  generatedAt: string
}

/**
 * Result of the carry intelligence check.
 * Fires when a task has been carried 3+ times.
 * Pulse shows this as a dialog: "Is this still real?"
 */
export interface CarryIntelligenceCheck {
  taskId: string
  taskTitle: string
  carriedCount: number
  suggestion: 'keep' | 'reschedule' | 'delete'
  reasoning: string    // Why Claude suggests this action
  newDeadline?: string // Suggested new deadline if action === 'reschedule'
}

/**
 * Behavioral pattern insight — produced after 7+ days of data.
 * Displayed in the weekly report.
 */
export interface BehavioralInsight {
  type: 'peak_window' | 'avoidance' | 'carry_pattern' | 'completion_streak' | 'underestimation'
  title: string         // e.g. "You avoid admin tasks on Mondays"
  description: string   // Detailed explanation
  recommendation: string
  confidence: number    // 0–100 — how confident Pulse is in this pattern
}

/**
 * Weekly performance summary.
 * Generated every Sunday. Can be shared as an image.
 */
export interface WeeklyPerformance {
  weekStart: string               // ISO date
  weekEnd: string                 // ISO date
  totalTasks: number
  completedTasks: number
  completionRate: number          // 0–100
  deepWorkHours: number
  longestStreak: number           // consecutive days with all daily north stars completed
  topNorthStar: keyof NorthStars  // which horizon got the most completed tasks
  biggestWin: string              // title of the highest-priority completed task
  behavioralInsights: BehavioralInsight[]
  pulseInsight: string            // Claude's one-paragraph summary of the week
  nextWeekFocus: string           // What Pulse recommends focusing on next week
}

// ─── STORAGE KEYS ─────────────────────────────────────────────────────────────

/**
 * All localStorage keys used by Pulse.
 *
 * RULE: NEVER hardcode these strings anywhere in the codebase.
 * Always import STORAGE_KEYS and use e.g. STORAGE_KEYS.NORTH_STARS
 *
 * Adding a new key? Add it here first, then use it everywhere else.
 */
export const STORAGE_KEYS = {
  NORTH_STARS:        'pulse_north_stars',       // NorthStars object
  TASKS:              'pulse_tasks',             // Task[] array
  MORNING_BRIEF:      'pulse_morning_brief',     // MorningBrief object (today's cache)
  BRIEF_DATE:         'pulse_brief_date',        // ISO date string of last brief
  NUDGE_HISTORY:      'pulse_nudge_history',     // NudgeMessage[] array
  SLEEP_HISTORY:      'pulse_sleep_history',     // AppleHealthSleepData[] last 7 nights
  WEEKLY_PERFORMANCE: 'pulse_weekly_performance',// WeeklyPerformance object (last week)
  BEHAVIORAL_DATA:    'pulse_behavioral_data',   // BehavioralInsight[] accumulating
  LAST_NUDGE_TIME:    'pulse_last_nudge_time',   // ISO datetime — prevents nudge spam
  ONBOARDING_DONE:    'pulse_onboarding_done',   // boolean string "true"
} as const
