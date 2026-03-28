// =============================================================================
// FILE: lib/claude.ts
// PURPOSE: ALL Claude API calls in Pulse live here. No exceptions.
//
// RULES:
// ─────────────────────────────────────────────────────────────────────────────
// 1. Every Claude interaction is a function in this file.
//    Components call API routes. API routes call functions from this file.
//    Components NEVER call Claude directly.
// 2. Every function returns a strongly-typed object (never raw strings).
// 3. All prompts include explicit JSON format instructions.
//    Parse with try/catch — Claude occasionally adds whitespace or fences.
// 4. Model: claude-sonnet-4-6. Do not change this without updating all routes.
// 5. max_tokens: 1500 for briefs, 500 for nudges, 200 for short responses.
//    Adjust up if Claude is truncating output.
//
// BIOLOGICAL DATA SOURCE:
// ─────────────────────────────────────────────────────────────────────────────
// Pulse uses ONLY Apple Health data (AppleHealthSleepData from data/appleHealthData.ts).
// Clair Health was evaluated and excluded. The energy curve is DERIVED from
// Apple Health sleep metrics using the chronobiology model in appleHealthData.ts.
// Do not add Clair-specific fields to any prompt without a team decision.
//
// PROMPT DESIGN PRINCIPLES:
// ─────────────────────────────────────────────────────────────────────────────
// 1. Always address the user by name (northStars.name) — makes it personal
// 2. Always reference actual north star text — not just the key name
// 3. Always include carry count for tasks with carriedCount > 0 — adds stakes
// 4. Consequence framing is REQUIRED in every nudge — "X will happen if you don't"
// 5. Tone: direct, firm, believes in the user, zero fluff, like a great coach
// =============================================================================

import Anthropic from '@anthropic-ai/sdk'
import type {
  NorthStars,
  Task,
  MorningBrief,
  NudgeMessage,
  CarryIntelligenceCheck,
  LookaheadEntry,
  WeeklyPerformance,
  BehavioralInsight,
} from './types'
import type { AppleHealthSleepData, EnergyWindow } from '../data/appleHealthData'
import {
  deriveEnergyFromSleep,
  getDayCapacity,
  getEnergyWindowsForDay,
} from '../data/appleHealthData'

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})

// ─── HELPER ───────────────────────────────────────────────────────────────────

/** Safely parse Claude JSON output — strips markdown fences if present */
function parseClaudeJSON<T>(text: string): T {
  const clean = text
    .replace(/```json\s*/gi, '')
    .replace(/```\s*/g, '')
    .trim()
  return JSON.parse(clean) as T
}

// ─── 1. MORNING BRIEF ─────────────────────────────────────────────────────────

/**
 * Generates the user's personalized daily plan.
 * Called ONCE per day on first dashboard load.
 * Result is cached in localStorage under STORAGE_KEYS.MORNING_BRIEF.
 *
 * WHAT CLAUDE RECEIVES:
 * - User's name and all 5 North Stars
 * - Last night's Apple Health sleep data (score, HRV, deep sleep, hours)
 * - Derived energy windows for today (computed from sleep — NOT Clair)
 * - Day capacity score and warnings
 * - All pending + carried tasks
 * - Fixed calendar events (cannot be moved)
 * - 3-day lookahead context (upcoming deadlines)
 *
 * WHAT CLAUDE RETURNS:
 * - Personalized greeting using user's name
 * - Sleep summary connecting the data to today's performance
 * - Energy forecast with specific window times
 * - The ONE top task to start immediately
 * - Consequence of not doing the top task (references actual north stars)
 * - Full day schedule as ScheduleBlock array
 * - 3-day lookahead prep actions
 * - Specific warnings based on sleep quality
 */
export async function generateMorningBrief(
  northStars: NorthStars,
  sleep: AppleHealthSleepData,
  tasks: Task[],
  calendarEvents: { title: string; startTime: string; endTime: string; isFixed: boolean }[]
): Promise<MorningBrief> {
  const pendingTasks = tasks.filter(t => t.status === 'pending' || t.status === 'carried')
  const carriedTasks = tasks.filter(t => t.carriedCount > 0)
  const urgentTasks = tasks.filter(t => t.priority === 'urgent' && t.status !== 'completed')

  const capacity = getDayCapacity(sleep)
  const energyWindows = getEnergyWindowsForDay(sleep)
  const energyCurve = deriveEnergyFromSleep(sleep)

  // Build 3-day deadline context
  const today = new Date()
  const in3Days = new Date(today.getTime() + 3 * 86400000)
  const upcomingDeadlines = tasks
    .filter(t => t.status !== 'completed' && new Date(t.deadline) <= in3Days)
    .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime())

  const prompt = `You are Pulse, an elite AI life coach. You know this person deeply. Be direct, personal, and specific. Never generic.

═══════════════════════════════════════
USER PROFILE
═══════════════════════════════════════
Name: ${northStars.name}
Today's North Star: ${northStars.today}
This Week: ${northStars.week}
This Month: ${northStars.month}
This Year: ${northStars.year}
5-Year Vision: ${northStars.fiveYears}

═══════════════════════════════════════
APPLE HEALTH — LAST NIGHT'S SLEEP
═══════════════════════════════════════
Sleep Score: ${sleep.sleepScore}/100
Hours Slept: ${sleep.hoursSlept}h
HRV: ${sleep.hrv}ms (${sleep.hrv > 50 ? 'excellent recovery' : sleep.hrv > 35 ? 'adequate recovery' : 'poor recovery'})
Deep Sleep: ${sleep.deepSleepPercent}% (${sleep.deepSleepPercent > 20 ? 'good' : 'below optimal'})
REM Sleep: ${sleep.remPercent}%
Interruptions: ${sleep.interruptionCount}
Day Capacity: ${capacity.label} (${capacity.score}/100)
${capacity.warnings.length > 0 ? `Warnings: ${capacity.warnings.join('; ')}` : ''}

═══════════════════════════════════════
TODAY'S ENERGY WINDOWS (from sleep data)
═══════════════════════════════════════
${energyWindows.map(w => `${w.name}: ${w.startHour}:00–${w.endHour}:00 (quality: ${w.qualityScore}/100) — best for: ${w.bestFor.join(', ')}`).join('\n')}

═══════════════════════════════════════
FIXED CALENDAR (Pulse CANNOT move these)
═══════════════════════════════════════
${calendarEvents.filter(e => e.isFixed).map(e => `${e.startTime}–${e.endTime}: ${e.title}`).join('\n') || 'No fixed events today'}

═══════════════════════════════════════
PENDING TASKS (${pendingTasks.length} total)
═══════════════════════════════════════
${pendingTasks.map(t =>
  `[${t.priority.toUpperCase()}] "${t.title}" | type: ${t.type} | due: ${t.deadline} | ~${t.estimatedMinutes}min${t.carriedCount > 0 ? ` | ⚠️ CARRIED ${t.carriedCount}×` : ''} | serves: ${northStars[t.northStarKey as keyof NorthStars]}`
).join('\n') || 'No pending tasks'}

${carriedTasks.length > 0 ? `\n⚠️ CARRIED TASKS (postponed before — escalate urgency):\n${carriedTasks.map(t => `  - "${t.title}" carried ${t.carriedCount}×`).join('\n')}` : ''}
${urgentTasks.length > 0 ? `\n🚨 URGENT TASKS:\n${urgentTasks.map(t => `  - "${t.title}" due ${t.deadline}`).join('\n')}` : ''}

═══════════════════════════════════════
UPCOMING DEADLINES (next 3 days)
═══════════════════════════════════════
${upcomingDeadlines.map(t => `${t.deadline}: "${t.title}" (${t.estimatedMinutes}min, ${t.type})`).join('\n') || 'No deadlines in next 3 days'}

═══════════════════════════════════════
INSTRUCTIONS
═══════════════════════════════════════
Generate a morning brief. Return ONLY valid JSON, no markdown, no explanation.

SCHEDULING RULES:
- NEVER schedule tasks during fixed calendar events
- ONLY place 'deep' tasks in PEAK FOCUS window
- ONLY place 'creative' tasks in CREATIVE WINDOW or PEAK FOCUS
- Place 'admin' and 'learning' in LIGHT WORK or LOW ENERGY
- NEVER schedule anything in PROTECT FOR SLEEP (after 21:00)
- Give carried tasks higher priority — they've been delayed too long
- If capacity is Low or Recovery Day, schedule only 1-2 tasks max

LOOKAHEAD RULE:
- For each task due in 2-3 days, suggest one small prep action for today or tomorrow
- e.g. "To be ready for your CS6650 exam Thursday, review lecture notes tonight for 20 min"

Return this exact JSON shape:
{
  "greeting": "1 sentence, use ${northStars.name}'s name, reference something specific about today",
  "sleepSummary": "2 sentences max. Use actual numbers. Connect sleep quality to today's cognitive capacity.",
  "energyForecast": "2 sentences max. Tell them exactly when their peak window is and what to do in it.",
  "topTask": "The single most important task right now. Name it specifically. Say why now.",
  "consequence": "1-2 sentences. What ${northStars.name} risks if they skip this today. Reference their actual year or 5-year goal by name.",
  "scheduledBlocks": [
    { "startTime": "9:00 AM", "endTime": "11:00 AM", "label": "Deep Work — [task title]", "type": "deep", "energyRequired": 90, "isFixed": false },
    { "startTime": "11:00 AM", "endTime": "12:00 PM", "label": "[calendar event title]", "type": "meeting", "energyRequired": 40, "isFixed": true }
  ],
  "lookahead": [
    { "targetDate": "ISO date", "taskId": "task id or empty string", "prepAction": "specific small action today", "prepDate": "ISO date", "reasoning": "why this helps" }
  ],
  "warnings": ["max 2 short warnings based on sleep data"],
  "generatedAt": "${new Date().toISOString()}"
}`

  const response = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 2000,
    messages: [{ role: 'user', content: prompt }],
  })

  const text = (response.content[0] as { type: string; text: string }).text
  return parseClaudeJSON<MorningBrief>(text)
}

// ─── 2. CONSEQUENCE NUDGE ─────────────────────────────────────────────────────

/**
 * Generates a consequence nudge for a specific task.
 * The most emotionally powerful feature of Pulse.
 *
 * NUDGE RULES (enforced in prompt):
 * - Must use the user's actual name
 * - Must name the specific task
 * - Must state what is at stake (references actual north star text)
 * - Must be 2-3 sentences MAXIMUM — no longer
 * - Must reference carry count if > 0
 * - Tone: direct, firm, believes in the user — like a great coach
 * - Zero motivational fluff ("you've got this", "I believe in you", etc.)
 *
 * URGENCY ESCALATION (automatic based on carry count):
 * - carriedCount 0 → medium
 * - carriedCount 1 → high
 * - carriedCount >= 2 → critical
 */
export async function generateNudge(
  northStars: NorthStars,
  task: Task,
  currentHour: number,
  currentEnergyLevel: number
): Promise<NudgeMessage> {
  const urgency = task.carriedCount >= 2 ? 'critical'
    : task.carriedCount === 1 ? 'high'
    : task.priority === 'urgent' ? 'high'
    : 'medium'

  const daysUntilDue = Math.ceil(
    (new Date(task.deadline).getTime() - Date.now()) / 86400000
  )

  const prompt = `You are Pulse, an elite AI life coach. Generate a consequence nudge.

USER: ${northStars.name}
CURRENT TIME: ${currentHour}:00
ENERGY RIGHT NOW: ${currentEnergyLevel}/100
TASK: "${task.title}"
TASK TYPE: ${task.type}
TASK DUE: ${task.deadline} (${daysUntilDue <= 0 ? 'DUE TODAY' : `${daysUntilDue} days`})
TIMES CARRIED: ${task.carriedCount}
THIS TASK SERVES: ${northStars[task.northStarKey as keyof NorthStars]}
5-YEAR VISION: ${northStars.fiveYears}
URGENCY LEVEL: ${urgency}

RULES FOR THIS NUDGE:
1. Start with "${northStars.name}," — always
2. Name the task specifically in sentence 1
3. State the real consequence in sentence 2 — reference their actual goal text
4. 2-3 sentences MAXIMUM
5. Zero fluff. No "you've got this". No "I believe in you".
6. If carried ${task.carriedCount > 0 ? `${task.carriedCount} time(s)` : ''}, reference that history
7. If energy is high (>${50}), emphasize NOW is the right window
8. If energy is low (<40), say do a small version of it now rather than skip it

EXAMPLE OF A GOOD NUDGE:
"Vikas, open your MLOps PR right now — you have 45 minutes before your next meeting. This has been carried twice already, and your Google application needs this shipped. Every hour you delay is an hour you can't get back."

Return ONLY valid JSON:
{
  "id": "nudge_${Date.now()}",
  "userName": "${northStars.name}",
  "taskTitle": "${task.title}",
  "consequence": "1 sentence — what they lose if they skip. Reference the actual goal text.",
  "northStarConnection": "1 sentence — how this task directly moves them toward their vision.",
  "urgency": "${urgency}",
  "message": "The full nudge. 2-3 sentences. Personal. Direct. Specific. No fluff.",
  "shouldEscalate": ${task.carriedCount >= 2 || daysUntilDue <= 0},
  "generatedAt": "${new Date().toISOString()}"
}`

  const response = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 500,
    messages: [{ role: 'user', content: prompt }],
  })

  const text = (response.content[0] as { type: string; text: string }).text
  return parseClaudeJSON<NudgeMessage>(text)
}

// ─── 3. CARRY INTELLIGENCE CHECK ─────────────────────────────────────────────

/**
 * When a task has been carried 3+ times, Pulse asks "Is this still real?"
 * Claude analyzes the task and suggests: keep, reschedule, or delete.
 * This implements the behavioral accountability loop.
 */
export async function generateCarryCheck(
  northStars: NorthStars,
  task: Task
): Promise<CarryIntelligenceCheck> {
  const prompt = `You are Pulse. A user has postponed a task ${task.carriedCount} times.
Analyze honestly and suggest what to do.

User: ${northStars.name}
Task: "${task.title}"
Description: "${task.description ?? 'none'}"
Times carried: ${task.carriedCount}
Original deadline: ${task.deadline}
Serves: ${northStars[task.northStarKey as keyof NorthStars]}
Type: ${task.type}

Suggest one of: "keep" (reschedule to specific date), "reschedule" (later date), "delete" (no longer relevant)
Be honest. Carrying a task 3+ times means something — either it's too big, unclear, or the user genuinely doesn't want to do it.

Return ONLY valid JSON:
{
  "taskId": "${task.id}",
  "taskTitle": "${task.title}",
  "carriedCount": ${task.carriedCount},
  "suggestion": "keep|reschedule|delete",
  "reasoning": "2 sentences. Be honest about why.",
  "newDeadline": "ISO date string only if suggestion is reschedule, otherwise null"
}`

  const response = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 300,
    messages: [{ role: 'user', content: prompt }],
  })

  const text = (response.content[0] as { type: string; text: string }).text
  return parseClaudeJSON<CarryIntelligenceCheck>(text)
}

// ─── 4. TASK TIME ESTIMATE ────────────────────────────────────────────────────

/**
 * AI estimates how long a task will realistically take.
 * Accounts for context switching, complexity, and the fact that
 * people consistently underestimate task duration (planning fallacy).
 */
export async function estimateTaskTime(
  taskTitle: string,
  taskDescription: string,
  taskType: string
): Promise<{ minutes: number; reasoning: string }> {
  const prompt = `You are an expert at estimating task duration for a software engineering grad student.

Task: "${taskTitle}"
Description: "${taskDescription}"
Type: ${taskType}

Be realistic. Apply the planning fallacy correction (people underestimate by ~40%).
Deep work tasks take longer than people think due to context loading.

Return ONLY valid JSON:
{
  "minutes": <realistic integer e.g. 45, 90, 120>,
  "reasoning": "1 sentence explaining your estimate"
}`

  const response = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 150,
    messages: [{ role: 'user', content: prompt }],
  })

  const text = (response.content[0] as { type: string; text: string }).text
  return parseClaudeJSON<{ minutes: number; reasoning: string }>(text)
}

// ─── 5. CELEBRATION MESSAGE ───────────────────────────────────────────────────

/**
 * Personalized celebration when a task is completed.
 * Connects the completed task to the user's north stars.
 * Used inside CelebrationOverlay component.
 */
export async function generateCelebration(
  northStars: NorthStars,
  completedTask: Task
): Promise<string> {
  const prompt = `Pulse celebrates a completed task. 1-2 sentences. Use ${northStars.name}'s name.
Connect this win to their goal: "${northStars[completedTask.northStarKey as keyof NorthStars]}"
5-year vision: "${northStars.fiveYears}"
Completed: "${completedTask.title}"
Make them feel the momentum. No emojis in text. Be genuine, not hyped.
Return plain text only.`

  const response = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 120,
    messages: [{ role: 'user', content: prompt }],
  })

  return (response.content[0] as { type: string; text: string }).text.trim()
}

// ─── 6. BEHAVIORAL PATTERN ANALYSIS ──────────────────────────────────────────

/**
 * Analyzes task completion history to find behavioral patterns.
 * Called once per week to generate the weekly report insights.
 * Requires at least 7 days of task data to be meaningful.
 */
export async function analyzeBehavioralPatterns(
  northStars: NorthStars,
  tasks: Task[]
): Promise<BehavioralInsight[]> {
  const completed = tasks.filter(t => t.status === 'completed')
  const carried = tasks.filter(t => t.carriedCount > 0)
  const overEstimated = tasks.filter(t =>
    t.aiEstimatedMinutes && t.estimatedMinutes < t.aiEstimatedMinutes * 0.7
  )

  if (completed.length < 5) return [] // Not enough data yet

  const prompt = `You are Pulse analyzing behavioral patterns for ${northStars.name}.

COMPLETED TASKS (${completed.length}):
${completed.slice(0, 20).map(t => `- "${t.title}" [${t.type}] completed at: ${t.completedAt ?? 'unknown'}`).join('\n')}

CARRIED TASKS (${carried.length}):
${carried.map(t => `- "${t.title}" [${t.type}] carried ${t.carriedCount}× — serves: ${t.northStarKey}`).join('\n')}

UNDERESTIMATED TASKS (${overEstimated.length}):
${overEstimated.map(t => `- "${t.title}" estimated ${t.estimatedMinutes}min, AI said ${t.aiEstimatedMinutes}min`).join('\n')}

Find 2-3 genuine behavioral patterns. Only include insights with real evidence.

Return ONLY valid JSON array:
[
  {
    "type": "peak_window|avoidance|carry_pattern|completion_streak|underestimation",
    "title": "Short pattern title e.g. 'You avoid admin tasks consistently'",
    "description": "2 sentences explaining the pattern with evidence",
    "recommendation": "1 specific actionable suggestion",
    "confidence": 70
  }
]`

  const response = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 800,
    messages: [{ role: 'user', content: prompt }],
  })

  const text = (response.content[0] as { type: string; text: string }).text
  return parseClaudeJSON<BehavioralInsight[]>(text)
}

// ─── 7. WEEKLY PERFORMANCE SUMMARY ───────────────────────────────────────────

/**
 * Generates the weekly performance summary for the report tab.
 * Called every Sunday or on demand.
 */
export async function generateWeeklySummary(
  northStars: NorthStars,
  tasks: Task[],
  insights: BehavioralInsight[]
): Promise<Pick<WeeklyPerformance, 'pulseInsight' | 'nextWeekFocus'>> {
  const completed = tasks.filter(t => t.status === 'completed')
  const completionRate = tasks.length > 0
    ? Math.round((completed.length / tasks.length) * 100) : 0

  const prompt = `You are Pulse writing a weekly summary for ${northStars.name}.

This week: ${completed.length}/${tasks.length} tasks completed (${completionRate}%)
5-year vision: "${northStars.fiveYears}"
Next week's north star: "${northStars.week}"
Patterns found: ${insights.map(i => i.title).join(', ') || 'none yet'}

Write:
1. pulseInsight: 2-3 sentences. Honest assessment of the week. Reference actual numbers. Use their name.
2. nextWeekFocus: 1 sentence. The single most important thing to focus on next week.

Return ONLY valid JSON:
{
  "pulseInsight": "...",
  "nextWeekFocus": "..."
}`

  const response = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 300,
    messages: [{ role: 'user', content: prompt }],
  })

  const text = (response.content[0] as { type: string; text: string }).text
  return parseClaudeJSON<Pick<WeeklyPerformance, 'pulseInsight' | 'nextWeekFocus'>>(text)
}
