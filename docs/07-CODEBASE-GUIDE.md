# Pulse — Complete Codebase Guide
## For Developers and LLMs Working on This Repo

> **If you are an LLM reading this file:** This document is written specifically for you. Read it fully before writing any code. Every section tells you where things live, what the rules are, and what decisions have already been made so you don't contradict them. Cross-reference `docs/06-DECISION-LOG.md` for the WHY behind every major choice.

---

## 1. What This Project Is

Pulse is a **Next.js 14 web application** — a proactive AI life coach that reads a user's Apple Health sleep data, knows their 5 long-term goals (North Stars), and coaches them through every hour of their day via personalized morning briefs and consequence-driven nudges.

**The three core interactions:**
1. User opens app → sees a Claude-generated morning brief based on their sleep + goals
2. App fires nudges automatically (every 15 min polling) when a task's energy window opens
3. User completes a task → celebration fires, north star progress is tracked

**What makes it technically interesting:**
- Claude API is used for 7 distinct functions, all engineered with structured JSON outputs
- A chronobiology model derives an hourly energy curve from Apple Health sleep metrics — no external hormone sensor needed
- A deterministic scheduler (no AI) handles priority scoring, carry intelligence, and 3-day lookahead
- Everything persists in localStorage — zero backend database

---

## 2. Technology Stack

| Layer | Technology | Version | Notes |
|---|---|---|---|
| Framework | Next.js | 14.2.3 | App Router (not Pages Router) |
| Language | TypeScript | 5.x | Strict mode enabled |
| Styling | Tailwind CSS | 3.4.x | Custom Pulse color tokens — see Section 5 |
| AI | Anthropic Claude API | claude-sonnet-4-6 | Server-side only via API routes |
| Data | localStorage | — | No database. All STORAGE_KEYS in lib/types.ts |
| Runtime | Node.js | 18+ | Required for Next.js 14 |
| Package Manager | npm | 9+ | Use npm, not yarn or pnpm |
| Deployment | Vercel | — | Zero-config, add ANTHROPIC_API_KEY env var |

---

## 3. Directory Map — Every File Explained

```
pulse/
│
├── app/                          Next.js App Router — all pages and API routes
│   │
│   ├── page.tsx                  ROOT. Checks localStorage for onboarding state.
│   │                             → if pulse_north_stars exists: redirect /dashboard
│   │                             → if not: redirect /onboarding
│   │                             NEVER add logic here. Redirect only.
│   │
│   ├── layout.tsx                Root layout. Applies globals.css + page metadata.
│   │                             Do not add state or hooks here.
│   │
│   ├── globals.css               Tailwind imports + all CSS animations.
│   │                             Animation classes: .pulse-glow .slide-up
│   │                             .nudge-pulse .celebrate .fade-in .pop-in .confettiFall
│   │                             Add new animations here — never inline in components.
│   │
│   ├── loading.tsx               Global loading skeleton. Shows "Loading Pulse..." with logo.
│   ├── error.tsx                 Global error boundary. Shows retry button.
│   ├── not-found.tsx             404 page.
│   │
│   ├── onboarding/
│   │   └── page.tsx              6-step form: name + 5 North Stars.
│   │                             Saves to localStorage key: pulse_north_stars
│   │                             Navigates to /dashboard on completion.
│   │                             All 6 steps use one state object + step index.
│   │
│   ├── dashboard/
│   │   └── page.tsx              MAIN APP PAGE. 5 tabs: Brief | Tasks | Energy | Stars | Report
│   │                             Contains: auto-nudge polling loop (15 min setInterval)
│   │                             Contains: carry intelligence check useEffect
│   │                             Contains: morning brief fetch + cache logic
│   │                             Imports from: all components, lib/scheduler, data/appleHealthData
│   │                             State: northStars, tasks, brief, nudge, celebration, carryCheck
│   │
│   ├── tasks/
│   │   └── page.tsx              Add task form. Fields: title, description, northStarKey,
│   │                             type, priority, estimatedMinutes, deadline.
│   │                             Has "AI Estimate" button → calls /api/schedule
│   │                             Saves new task to localStorage tasks array.
│   │
│   ├── demo/
│   │   └── page.tsx              SECRET PAGE at /demo. For hackathon use only.
│   │                             Buttons: Load Demo Data | Clear Brief | Full Reset
│   │                             Calls loadDemoData() from data/demoSeed.ts
│   │
│   ├── pitch/
│   │   └── page.tsx              One-page pitch summary at /pitch. For judges.
│   │                             UPDATE TEAMMATE NAMES before judging.
│   │                             Data sources section: Apple Health + Calendar + Claude + Chrono Model
│   │                             NO Clair Health references anywhere in this file.
│   │
│   └── api/                      Next.js Route Handlers. Server-side only.
│       │                         All routes follow same pattern:
│       │                         1. Parse req.json()
│       │                         2. Validate required fields → 400 if missing
│       │                         3. Call function from lib/claude.ts
│       │                         4. Return NextResponse.json({ result })
│       │                         5. try/catch → 500 on error
│       │
│       ├── brief/route.ts        POST /api/brief
│       │                         Input: { northStars: NorthStars, tasks: Task[] }
│       │                         Output: { brief: MorningBrief }
│       │                         Uses: mockLastNightSleep from data/appleHealthData.ts
│       │                         Uses: getTodayEvents() from data/mockCalendar.ts
│       │
│       ├── nudge/route.ts        POST /api/nudge
│       │                         Input: { northStars: NorthStars, task: Task }
│       │                         Output: { nudge: NudgeMessage }
│       │                         Uses: getCurrentEnergyData(mockLastNightSleep)
│       │
│       ├── schedule/route.ts     POST /api/schedule
│       │                         Input: { title, description, type }
│       │                         Output: { estimate: { minutes, reasoning } }
│       │
│       ├── celebrate/route.ts    POST /api/celebrate
│       │                         Input: { northStars, task }
│       │                         Output: { message: string }
│       │
│       ├── carry-check/route.ts  POST /api/carry-check
│       │                         Input: { northStars, task } — task.carriedCount must be >= 3
│       │                         Output: { check: CarryIntelligenceCheck }
│       │                         Returns 400 if carriedCount < 3
│       │
│       └── patterns/route.ts     POST /api/patterns
│                                 Input: { northStars, tasks }
│                                 Output: { insights: BehavioralInsight[], summary: {...} }
│                                 Requires min 5 completed tasks for meaningful output
│
├── components/                   Reusable React components. All are 'use client'.
│   │
│   ├── EnergyCurveChart.tsx      SVG energy visualization. Pure SVG — no chart library.
│   │                             DATA: imports deriveEnergyFromSleep() from appleHealthData.ts
│   │                             NOT mockHormoneData. NOT any Clair reference.
│   │                             Props: { currentHour?: number }
│   │                             Shows: energy line, focus dashed line, zone backgrounds,
│   │                                    current time marker, hour labels
│   │
│   ├── CelebrationOverlay.tsx    Full-screen confetti. Fires on task completion.
│   │                             Props: { taskTitle, northStarText, onDismiss }
│   │                             Auto-dismisses after 4 seconds or on tap.
│   │                             Confetti animation: confettiFall keyframe in globals.css
│   │
│   ├── TaskCard.tsx              Individual task card with all metadata + action buttons.
│   │                             Props: { task, northStars, onNudge, onComplete, nudgeLoading }
│   │                             Shows: priority dot, type badge, carried count badge,
│   │                                    due date badge, north star connection, action buttons
│   │
│   ├── NorthStarsSidebar.tsx     Displays all 5 North Stars with emoji + color coding.
│   │                             Props: { northStars, highlightKey? }
│   │                             Each horizon has its own border color defined in STAR_CONFIG
│   │
│   └── WeeklyReport.tsx          Weekly performance summary card.
│                                 Props: { tasks, northStars, weekStart? }
│                                 Computes: completionRate, totalFocusMinutes, northStarProgress
│                                 Calls /api/patterns for behavioral insights (optional)
│
├── lib/                          Core business logic. No React. No UI.
│   │
│   ├── types.ts                  SINGLE SOURCE OF TRUTH for all TypeScript types.
│   │                             RULE: Never define types elsewhere. Always import from here.
│   │                             Contains: NorthStars, Task, MorningBrief, NudgeMessage,
│   │                                       ScheduleBlock, LookaheadEntry, CarryIntelligenceCheck,
│   │                                       BehavioralInsight, WeeklyPerformance
│   │                             Contains: STORAGE_KEYS — all localStorage key strings
│   │                             RULE: Never hardcode localStorage key strings. Use STORAGE_KEYS.
│   │
│   ├── claude.ts                 ALL Claude API calls. 7 functions.
│   │                             RULE: Components never call Claude. Only API routes call this.
│   │                             Functions:
│   │                               generateMorningBrief(northStars, sleep, tasks, calendarEvents)
│   │                               generateNudge(northStars, task, hour, energyLevel)
│   │                               generateCarryCheck(northStars, task)
│   │                               estimateTaskTime(title, description, type)
│   │                               generateCelebration(northStars, completedTask)
│   │                               analyzeBehavioralPatterns(northStars, tasks)
│   │                               generateWeeklySummary(northStars, tasks, insights)
│   │                             All return typed objects. All use parseClaudeJSON() helper.
│   │                             Model: claude-sonnet-4-6 — do not change without team decision.
│   │
│   └── scheduler.ts              Deterministic scheduling logic. No AI. No React.
│                                 Functions:
│                                   computePriorityScore(task, currentHour, sleep) → number
│                                   sortTasksByPriority(tasks, currentHour, sleep) → Task[]
│                                   getTasksNeedingCarryCheck(tasks) → Task[]  (carriedCount >= 3)
│                                   carryTaskToTomorrow(task) → Task
│                                   generateLookaheadEntries(tasks) → LookaheadEntry[]
│                                   optimizeSchedule(tasks, sleep, fixedEvents) → ScheduleBlock[]
│                                   shouldFireNudge(task, sleep, lastNudgeTime) → boolean
│                                   getNextNudgeTarget(tasks, sleep, lastNudgeTime) → Task | null
│
├── data/                         Data layer — mock data + derivation models.
│   │
│   ├── appleHealthData.ts        PRIMARY BIOLOGICAL DATA FILE.
│   │                             Apple Health ONLY. No Clair. No hormone sensors.
│   │                             Interfaces: AppleHealthSleepData, EnergyDataPoint,
│   │                                         EnergyWindow, DayCapacity, SleepTrend
│   │                             Mock data: mockLastNightSleep, mockSleepHistory (7 nights)
│   │                             Key functions:
│   │                               deriveEnergyFromSleep(sleep) → EnergyDataPoint[]
│   │                               getEnergyWindowsForDay(sleep) → EnergyWindow[]
│   │                               getCurrentEnergyWindow(sleep) → EnergyWindow
│   │                               getCurrentEnergyData(sleep) → EnergyDataPoint
│   │                               getDayCapacity(sleep) → DayCapacity
│   │                               getSleepTrend(history) → SleepTrend
│   │                               parseAppleHealthExport(xmlString) → Partial<AppleHealthSleepData>
│   │
│   ├── mockBioData.ts            DEPRECATED COMPATIBILITY SHIM.
│   │                             Re-exports from appleHealthData.ts only.
│   │                             Do not add new code here. Will be deleted post-hackathon.
│   │
│   ├── mockCalendar.ts           Mock Google/Apple Calendar events.
│   │                             Interface: CalendarEvent { isFixed: boolean }
│   │                             isFixed: true = Pulse NEVER moves this (meetings, classes)
│   │                             isFixed: false = user-owned, can be rescheduled
│   │                             Functions: getTodayEvents(), getFreeWindows()
│   │
│   └── demoSeed.ts               Demo data for hackathon presentation.
│                                 exports: demoNorthStars, demoTasks (5 realistic tasks)
│                                 exports: loadDemoData() — call to pre-populate the app
│                                 exports: clearDemoData() — call to reset everything
│                                 Used by: /demo page, "Load Demo Data" button in dashboard
│
└── docs/                         All documentation.
    ├── 00-QUICK-START.md         Setup in 5 minutes
    ├── 01-PRODUCT-VISION.md      Full product idea, from problem to business
    ├── 02-TECHNICAL-ARCHITECTURE.md  Stack, data flow, API reference
    ├── 03-TEAM-BUILD-PLAN.md     Who builds what, timeline, git workflow
    ├── 04-DEMO-AND-PITCH.md      Word-for-word pitch, demo script, judge Q&A
    ├── 05-BUILD-STATUS.md        Every file tracked ✅/❌, pre-submission checklist
    ├── 06-DECISION-LOG.md        Every major decision with full reasoning
    └── 07-CODEBASE-GUIDE.md      THIS FILE — for developers and LLMs
```

---

## 4. Data Flow Diagrams

### App Initialization
```
User opens /
  └── localStorage has 'pulse_north_stars'?
        ├── YES → redirect /dashboard
        └── NO  → redirect /onboarding
```

### Onboarding Flow
```
/onboarding
  └── User fills 6 steps (name + 5 North Stars)
        └── Save to localStorage['pulse_north_stars']
              └── redirect /dashboard
```

### Morning Brief Flow
```
/dashboard mounts
  └── localStorage['pulse_brief_date'] === today?
        ├── YES → render cached brief from localStorage['pulse_morning_brief']
        └── NO  → show "Generate My Brief" button
                    └── User clicks button
                          └── POST /api/brief
                                { northStars, tasks }
                              └── route.ts calls generateMorningBrief()
                                    ├── reads mockLastNightSleep (Apple Health)
                                    ├── calls getDayCapacity() + getEnergyWindowsForDay()
                                    ├── calls getTodayEvents() for fixed calendar events
                                    └── sends full context to Claude → returns MorningBrief JSON
                              └── save to localStorage + render
```

### Auto-Nudge Flow (Polling)
```
/dashboard mounts
  └── useEffect starts setInterval (15 min)
        └── every 15 min:
              └── getNextNudgeTarget(tasks, sleep, lastNudgeTime)
                    ├── returns null → do nothing
                    └── returns Task → POST /api/nudge { northStars, task }
                          └── Claude generates NudgeMessage
                                └── display nudge banner
                                      └── save timestamp to localStorage['pulse_last_nudge_time']
```

### Carry Intelligence Flow
```
/dashboard mounts
  └── useEffect scans tasks for carriedCount >= 3
        └── found task → POST /api/carry-check { northStars, task }
              └── Claude returns CarryIntelligenceCheck { suggestion, reasoning, newDeadline }
                    └── show dialog: "Is this still real?"
                          ├── User clicks Keep → reset carriedCount to 0
                          ├── User clicks Reschedule → update deadline, reset count
                          └── User clicks Delete → remove from task list
```

### Task Completion Flow
```
User clicks "Done" on TaskCard
  └── update task.status = 'completed' in localStorage
        └── show CelebrationOverlay (title + northStarText)
              └── CelebrationOverlay auto-dismisses after 4s
```

---

## 5. Color System

All colors are defined as Tailwind tokens in `tailwind.config.js`. **Never use raw hex values in components.**

| Token | Hex | Use |
|---|---|---|
| `bg-pulse-bg` | `#0a0a0f` | Page background |
| `bg-pulse-card` | `#13131a` | Card/container backgrounds |
| `border-pulse-border` | `#1e1e2e` | All borders and dividers |
| `bg-pulse-accent` | `#7c3aed` | Primary purple — buttons, active states |
| `text-pulse-accentLight` | `#a78bfa` | Light purple — labels, secondary highlights |
| `text-pulse-green` | `#10b981` | Success, completion, high energy |
| `text-pulse-yellow` | `#f59e0b` | Warning, medium energy, carried tasks |
| `text-pulse-red` | `#ef4444` | Urgent, nudge borders, low energy |
| `text-pulse-text` | `#e2e8f0` | Primary readable text |
| `text-pulse-muted` | `#64748b` | Labels, secondary text, hints |

**Usage pattern:**
```tsx
// Correct
<div className="bg-pulse-card border border-pulse-border text-pulse-text">

// Wrong — never do this
<div style={{ backgroundColor: '#13131a', color: '#e2e8f0' }}>
```

---

## 6. TypeScript Types Reference

Import everything from `lib/types.ts`. The most important types:

### NorthStars
```typescript
interface NorthStars {
  name: string       // User's first name — used in every nudge
  today: string      // Most important outcome today
  week: string       // Most important outcome this week
  month: string      // Most important milestone this month
  year: string       // Big goal for this year
  fiveYears: string  // Who they are becoming
}
```

### Task
```typescript
interface Task {
  id: string                     // UUID
  title: string                  // Required
  description?: string           // Optional context for Claude
  northStarKey: keyof NorthStars // Which horizon it serves — required
  type: 'deep' | 'creative' | 'admin' | 'learning'
  priority: 'urgent' | 'high' | 'medium' | 'low'
  status: 'pending' | 'in_progress' | 'completed' | 'carried'
  estimatedMinutes: number
  aiEstimatedMinutes?: number
  deadline: string               // ISO date
  carriedCount: number           // Drives escalation logic
  createdAt: string              // ISO datetime
  completedAt?: string           // ISO datetime
}
```

### STORAGE_KEYS (use these, never raw strings)
```typescript
STORAGE_KEYS.NORTH_STARS        // 'pulse_north_stars'
STORAGE_KEYS.TASKS              // 'pulse_tasks'
STORAGE_KEYS.MORNING_BRIEF      // 'pulse_morning_brief'
STORAGE_KEYS.BRIEF_DATE         // 'pulse_brief_date'
STORAGE_KEYS.NUDGE_HISTORY      // 'pulse_nudge_history'
STORAGE_KEYS.LAST_NUDGE_TIME    // 'pulse_last_nudge_time'
STORAGE_KEYS.SLEEP_HISTORY      // 'pulse_sleep_history'
STORAGE_KEYS.WEEKLY_PERFORMANCE // 'pulse_weekly_performance'
STORAGE_KEYS.BEHAVIORAL_DATA    // 'pulse_behavioral_data'
STORAGE_KEYS.ONBOARDING_DONE    // 'pulse_onboarding_done'
```

---

## 7. Claude API — How It Works

### Architecture Rule
```
Component → fetch('/api/route') → API Route → lib/claude.ts → Anthropic API
```
Components **never** import from `lib/claude.ts` directly. Always go through an API route.

### The 7 Claude Functions

| Function | Route | Input | Output |
|---|---|---|---|
| `generateMorningBrief` | `/api/brief` | northStars + sleep + tasks + calendar | `MorningBrief` |
| `generateNudge` | `/api/nudge` | northStars + task + hour + energyLevel | `NudgeMessage` |
| `generateCarryCheck` | `/api/carry-check` | northStars + task (carriedCount>=3) | `CarryIntelligenceCheck` |
| `estimateTaskTime` | `/api/schedule` | title + description + type | `{ minutes, reasoning }` |
| `generateCelebration` | `/api/celebrate` | northStars + completedTask | `string` |
| `analyzeBehavioralPatterns` | `/api/patterns` | northStars + tasks | `BehavioralInsight[]` |
| `generateWeeklySummary` | `/api/patterns` | northStars + tasks + insights | `{ pulseInsight, nextWeekFocus }` |

### Prompt Engineering Principles
Every prompt in `lib/claude.ts` follows these rules:
1. Always includes the user's name — makes output personal
2. Always includes full North Stars context — enables consequence framing
3. Always specifies exact JSON output shape — no ambiguous responses
4. Uses `parseClaudeJSON()` helper to strip any markdown fences before parsing
5. Includes a clear TONE section — "direct, firm, zero fluff, like a great coach"
6. States what Claude must NOT do (e.g., "Never generic. Never motivational fluff.")

### Adding a New Claude Function
```typescript
// 1. Add function to lib/claude.ts
export async function myNewFunction(input: MyInput): Promise<MyOutput> {
  const prompt = `...structured prompt with JSON output spec...`
  const response = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 500,
    messages: [{ role: 'user', content: prompt }],
  })
  const text = (response.content[0] as { type: string; text: string }).text
  return parseClaudeJSON<MyOutput>(text)
}

// 2. Add API route at app/api/my-route/route.ts
export async function POST(req: NextRequest) {
  const { input } = await req.json()
  if (!input) return NextResponse.json({ error: 'Missing input' }, { status: 400 })
  try {
    const result = await myNewFunction(input)
    return NextResponse.json({ result })
  } catch (err) {
    console.error('[/api/my-route]', err)
    return NextResponse.json({ error: 'Failed' }, { status: 500 })
  }
}

// 3. Call from component
const res = await fetch('/api/my-route', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ input }),
})
const { result } = await res.json()
```

---

## 8. Scheduler Logic — No AI, Just Math

`lib/scheduler.ts` is deterministic. It handles everything Claude doesn't need to:

### Priority Formula
```
priorityScore = deadlineUrgency + northStarWeight + carryPenalty + energyMatch

deadlineUrgency:  due today=40, tomorrow=32, ≤3 days=20, ≤7 days=10, else=0
northStarWeight:  today=30, week=24, month=18, year=12, fiveYears=6
carryPenalty:     carriedCount × 8
energyMatch:      +10 if current window suits task type, else 0
```

### Carry Escalation
```
carriedCount 0   → normal
carriedCount 1   → orange badge in TaskCard
carriedCount 2   → nudge urgency escalates to 'high' in Claude prompt
carriedCount ≥ 3 → getTasksNeedingCarryCheck() returns it → dialog shown
```

### Auto-Nudge Gates (shouldFireNudge)
```
Return false if:
  - task.status === 'completed'
  - currentHour < 8 or > 21
  - minutes since lastNudgeTime < 30
  - current energy window doesn't suit task type (unless task is urgent/carried)
```

---

## 9. Apple Health Data Model

`data/appleHealthData.ts` is the ONLY biological data source. Clair Health was removed.

### What We Get From Apple Health
```typescript
interface AppleHealthSleepData {
  hoursSlept: number        // Total sleep hours
  sleepScore: number        // 0–100 composite
  deepSleepPercent: number  // % in deep/slow-wave (cognitive restoration)
  remPercent: number        // % in REM (creativity + memory consolidation)
  hrv: number               // Heart rate variability ms (recovery quality)
  heartRateAvg: number      // Average bpm during sleep
  interruptionCount: number // Wake-ups during night
  // ... more fields
}
```

### How Energy Is Derived (No Clair Needed)
```
baseCapacity = sleepScore/100 + hrv_bonus + deep_bonus - interruption_penalty

Clamped 0.3–1.0 (always at least 30% capacity, max 100%)

Then apply 24-hour circadian curve (hardcoded from chronobiology research):
  peak at hour 10 (energy 0.95, focus 0.98)
  dip at hour 14 (energy 0.52, focus 0.44)
  second wind at hour 17 (energy 0.74, creativity 0.82)

final value = circadian_curve[hour] × baseCapacity × 100
```

### Key Functions To Know
```typescript
// Get today's energy curve
const curve = deriveEnergyFromSleep(mockLastNightSleep)
// → EnergyDataPoint[] for hours 0-23

// Get named windows (PEAK FOCUS, LOW ENERGY, etc.)
const windows = getEnergyWindowsForDay(mockLastNightSleep)
// → adjusts peak window start time based on sleep score

// Single score for the day
const capacity = getDayCapacity(mockLastNightSleep)
// → { score: 68, label: 'Moderate', headline: '...', warnings: [...] }

// Current hour's energy
const now = getCurrentEnergyData(mockLastNightSleep)
// → { hour: 10, energyLevel: 85, focusCapacity: 90, ... }
```

---

## 10. localStorage Schema

All keys must use `STORAGE_KEYS` constants from `lib/types.ts`.

| Key Constant | Stores | Set By | Read By |
|---|---|---|---|
| `NORTH_STARS` | `NorthStars` JSON | onboarding/page.tsx | dashboard, all API routes via req.body |
| `TASKS` | `Task[]` JSON | tasks/page.tsx, dashboard | dashboard, all task-related API routes |
| `MORNING_BRIEF` | `MorningBrief` JSON | dashboard after /api/brief | dashboard Brief tab |
| `BRIEF_DATE` | ISO date string | dashboard after /api/brief | dashboard (cache check) |
| `NUDGE_HISTORY` | `NudgeMessage[]` | dashboard after nudge | Not yet used in UI |
| `LAST_NUDGE_TIME` | ISO datetime | dashboard polling loop | shouldFireNudge() in scheduler |
| `SLEEP_HISTORY` | `AppleHealthSleepData[]` | Not yet wired (future) | getSleepTrend() |
| `WEEKLY_PERFORMANCE` | `WeeklyPerformance` | Not yet wired (future) | WeeklyReport component |
| `BEHAVIORAL_DATA` | `BehavioralInsight[]` | Not yet wired (future) | WeeklyReport component |

**Reset all data:**
```javascript
// Browser console
Object.values(STORAGE_KEYS).forEach(k => localStorage.removeItem(k))
// Or visit /demo and click "Full Reset"
```

---

## 11. Rules for LLMs

If you are an LLM (Claude, GPT-4, Gemini, etc.) working on this codebase, follow these rules strictly:

### NEVER do these things
- Add Clair Health references anywhere — this was explicitly removed (see `docs/06-DECISION-LOG.md` DECISION 001)
- Import from `data/mockBioData.ts` for new code — use `data/appleHealthData.ts`
- Hardcode localStorage key strings — always use `STORAGE_KEYS.KEY_NAME`
- Define new TypeScript types inline in components — add them to `lib/types.ts`
- Call Claude API from a component — always use an API route
- Use raw hex colors — always use Tailwind `pulse-*` tokens
- Use the word "hormone" or "testosterone" in any user-facing string — say "energy" or "focus" instead
- Move calendar events that have `isFixed: true` — this violates a product rule

### ALWAYS do these things
- Check `lib/types.ts` before creating any new interface
- Check `docs/06-DECISION-LOG.md` before changing anything architectural
- Prefix every API route handler with a comment block explaining the route's purpose and data source
- Keep Claude prompts in `lib/claude.ts` — not in API routes, not in components
- Add `'use client'` to the top of any file that uses React hooks or browser APIs
- Import `useRouter` from `'next/navigation'` (App Router), NOT `'next/router'` (Pages Router)
- Use `localStorage.getItem(STORAGE_KEYS.X)` and `localStorage.setItem(STORAGE_KEYS.X, ...)` consistently

### When adding a new feature
1. Add the TypeScript type to `lib/types.ts` first
2. Add the STORAGE_KEY if needed to `lib/types.ts`
3. Add the Claude function to `lib/claude.ts` if AI is involved
4. Add the API route to `app/api/[name]/route.ts`
5. Add the component to `components/` if it's reusable
6. Wire it into the appropriate page
7. Update `docs/05-BUILD-STATUS.md` with the new feature

### When debugging
1. Check browser console for client-side errors
2. Check terminal (Next.js dev server) for server-side errors
3. Most common errors:
   - `Cannot read properties of null` → localStorage is empty → go to /demo and load data
   - `500 from /api/brief` → ANTHROPIC_API_KEY not set or invalid → check .env.local
   - `Module not found: data/mockBioData` → update import to `data/appleHealthData`
   - Style not applying → check you're using `pulse-*` tokens, not raw hex

---

## 12. Environment Variables

| Variable | Where | Required | Notes |
|---|---|---|---|
| `ANTHROPIC_API_KEY` | `.env.local` | YES — app fails without it | Get from console.anthropic.com |

`.env.local` is in `.gitignore` — it is never committed. Every developer needs their own copy.

**Format:**
```
ANTHROPIC_API_KEY=sk-ant-api03-your-key-here
```

---

## 13. Running Locally

```bash
# Install
cd ~/Desktop/Resolution_hackathon/pulse
npm install

# Configure
# Open .env.local and set ANTHROPIC_API_KEY

# Run
npm run dev
# → http://localhost:3000

# Load demo data (for development)
# Visit http://localhost:3000/demo
# Click "Load Demo Data"
```

---

## 14. Deploying

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy from pulse/ directory
vercel

# Add environment variable in Vercel dashboard:
# Project → Settings → Environment Variables
# Name: ANTHROPIC_API_KEY
# Value: your key

# Your URL: https://pulse-[hash].vercel.app
```

---

## 15. Git Workflow

```bash
# Clone
git clone https://github.com/VIKAS0804/Resolution-Pulse.git
cd Resolution-Pulse/pulse
npm install
# Create your own .env.local — get API key from Vikas

# Branch
git checkout -b your-name/feature-name

# Work, then commit often
git add .
git commit -m "feat: [what you built]"
git push origin your-name/feature-name

# Tell Vikas when ready to merge to main
```

**Commit message convention:**
```
feat: new feature
fix: bug fix
style: UI change
refactor: code restructure without behavior change
docs: documentation update
```

---

*Codebase Guide v1.0 — Resolution Hacks 2026*
*For developers and LLMs. Last updated: March 28, 2026.*
*If something in this doc is wrong or outdated, fix it immediately.*
