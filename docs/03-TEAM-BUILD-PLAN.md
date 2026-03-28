# Pulse — Team Roles & Build Plan
## Who Does What, What's Done, and What Needs to Be Built

---

## The Team

| Person | Background | Role |
|---|---|---|
| **Vikas** | CS — ML/AI, distributed systems, backend | Tech Lead + AI Integration |
| **Teammate 2** | Data Science | Chronobiology Model + Data Science Layer |
| **Teammate 3** | Data Engineering | Data Pipelines + API Integrations |
| **Teammate 4** | Information Systems | Frontend Polish + Demo + Pitch |

---

## What's Already Built (Vikas — Done Before 9 AM ✅)

### Foundation
- [x] Next.js 14 project with TypeScript + Tailwind CSS
- [x] Dark theme with full Pulse color system
- [x] Global animations (slide-up, pulse-glow, nudge-pulse, celebrate, confettiFall)
- [x] App routing: `/` → `/onboarding` → `/dashboard` → `/tasks`
- [x] Error handling pages (error.tsx, not-found.tsx, loading.tsx)

### Pages
- [x] **Onboarding page** (`/onboarding`) — 6-step flow collecting name + 5 North Stars
- [x] **Dashboard page** (`/dashboard`) — 5-tab interface: Brief, Tasks, Energy, Stars, Report
- [x] **Tasks page** (`/tasks`) — Add task with type, deadline, north star selection, AI estimate
- [x] **Demo page** (`/demo`) — Hackathon control panel for loading data and resetting
- [x] **Pitch page** (`/pitch`) — One-page visual pitch summary for judges

### Components
- [x] **EnergyCurveChart** — SVG hourly energy visualization with zone labels (Peak, Dip, Creative)
- [x] **CelebrationOverlay** — Full-screen confetti + dopamine celebration on task completion
- [x] **TaskCard** — Task display with badges, priority, carried count, nudge + complete buttons
- [x] **NorthStarsSidebar** — Clean display of all 5 goal horizons
- [x] **WeeklyReport** — Completion rate, deep work hours, north star progress, Pulse insight

### AI Integration
- [x] **Claude client** (`lib/claude.ts`) — All 4 Claude API functions
- [x] **`/api/brief`** — Morning brief generation (sleep + hormones + tasks + north stars)
- [x] **`/api/nudge`** — Consequence nudge generation
- [x] **`/api/schedule`** — AI task time estimation
- [x] **`/api/celebrate`** — Task completion celebration message

### Data Layer
- [x] **TypeScript types** (`lib/types.ts`) — All shared interfaces
- [x] **Mock Apple Health data** (`data/mockBioData.ts`) — Sleep score, HRV, deep sleep
- [x] **Mock Clair hormone data** (`data/mockBioData.ts`) — Hourly energy curve (male profile)
- [x] **Mock calendar events** (`data/mockCalendar.ts`) — Fixed events + free window calculator
- [x] **Demo seed data** (`data/demoSeed.ts`) — 5 realistic tasks, full profile, load/clear functions

### Configuration
- [x] `package.json` with all dependencies
- [x] `tailwind.config.js` with Pulse color system
- [x] `tsconfig.json` with path aliases
- [x] `next.config.js`
- [x] `.env.local` (needs real API key)
- [x] `.gitignore`
- [x] Full README with setup instructions

---

## What Needs to Be Built Today

---

## Teammate 2 — Data Scientist

### Your Files
- Primary: `data/mockBioData.ts`
- Secondary: new file `lib/bioModel.ts` (create this)

### Task 1: Enrich the Hormone Curve Model
**File:** `data/mockBioData.ts`

The current mock data uses a fixed male profile. Make it dynamic — the curve should shift based on last night's sleep score.

```typescript
// Add this function to mockBioData.ts:
export function getAdjustedHormoneCurve(sleepScore: number): HormoneDataPoint[] {
  // If sleepScore < 60: shift peak window later by 1 hour, reduce peak values by 15%
  // If sleepScore < 45: shift by 2 hours, reduce by 25%, shorten peak duration
  // If sleepScore > 80: boost peak values by 10%, extend peak window by 30 min
  // Return the adjusted mockHormoneData array
}
```

**Why it matters:** This makes the morning brief feel genuinely personalized. A 5-hour sleep night should produce a very different schedule than an 8-hour night.

### Task 2: Add Female Hormone Profile
**File:** `data/mockBioData.ts`

The current data is a male testosterone/cortisol profile. Add a female profile based on estrogen/progesterone rhythms:

```typescript
// Female profile: estrogen peaks mid-morning and mid-cycle
// Different creativity and mood patterns than male profile
export const femaleHormoneData: HormoneDataPoint[] = [
  // Estrogen-driven: creative window earlier (8-10 AM)
  // Lower testosterone curve overall
  // Stronger mood component
  // ... fill in based on chronobiology research
]
```

Add a `profile: 'male' | 'female'` field to the user's North Stars or a separate user preferences object.

### Task 3: Task-to-Window Optimizer
**File:** Create `lib/bioModel.ts`

```typescript
// Given a list of pending tasks and the current hormone curve,
// return an optimized daily schedule that places:
// - 'deep' tasks in highest focus windows
// - 'creative' tasks in highest creativity windows
// - 'admin' tasks in low-energy windows
// - 'learning' tasks in moderate-energy windows
// Never schedule tasks during fixed calendar events

export function optimizeSchedule(
  tasks: Task[],
  hormoneData: HormoneDataPoint[],
  calendarEvents: CalendarEvent[]
): ScheduleBlock[]
```

This function is called by `/api/brief` to generate the `scheduledBlocks` array — right now Claude does this reasoning in its prompt. A dedicated model will be more reliable.

### Task 4: Productivity Score
**File:** `lib/bioModel.ts`

```typescript
// Given sleep data, return a 0-100 "today's capacity" score
// with a short human-readable explanation
export function getDayCapacityScore(sleep: SleepData): {
  score: number
  label: 'Exceptional' | 'Strong' | 'Moderate' | 'Low' | 'Recovery Day'
  explanation: string
}
```

Display this prominently on the dashboard — it's a powerful single number that sets the context for the whole day.

---

## Teammate 3 — Data Engineer

### Your Files
- Primary: `data/mockBioData.ts`, `data/mockCalendar.ts`
- Secondary: new file `lib/dataLayer.ts` (create this)

### Task 1: Richer Apple Health Sleep Data
**File:** `data/mockBioData.ts`

The current mock has one night's data. Add a week of historical sleep data and a function to analyze trends:

```typescript
export const sleepHistory: SleepData[] = [
  // Last 7 nights of data
  // Vary scores between 55-85 to make it realistic
  // Include some bad nights (< 60) and good nights (> 75)
]

export function getSleepTrend(): {
  average: number
  trend: 'improving' | 'stable' | 'declining'
  insight: string   // e.g. "Your sleep has declined 3 nights in a row"
}
```

### Task 2: Real Apple Health XML Parser (Stretch Goal)
**File:** `lib/dataLayer.ts`

Apple Health can export data as XML. Build a parser that extracts sleep data from a real Apple Health export:

```typescript
export function parseAppleHealthExport(xmlString: string): SleepData {
  // Parse HKCategoryTypeIdentifierSleepAnalysis records
  // Extract: total sleep time, deep sleep, REM, heart rate during sleep
  // Return normalized SleepData object
}
```

For the demo: hardcode a realistic export snippet as a string and show the parser working live.

### Task 3: Richer Mock Calendar
**File:** `data/mockCalendar.ts`

Add more variety to the calendar — right now it has 3 events. Make it feel like a real busy student's day:

```typescript
// Add events like:
// - "CS6650 Office Hours" (morning)
// - "Lunch with teammates" (noon — personal, not fixed)
// - "Sprint Review — Group 408" (afternoon)
// - "Gym" (evening — personal, can be moved)
// Mark gym/lunch as isFixed: false so Pulse knows it can suggest moving them
```

### Task 4: Free Window Analyzer
**File:** `data/mockCalendar.ts`

The `getFreeWindows()` function exists but is basic. Improve it to return windows with quality scores:

```typescript
export function getFreeWindowsWithQuality(
  hormoneData: HormoneDataPoint[]
): {
  start: string
  end: string
  durationMins: number
  qualityScore: number   // 0-100 based on hormone levels during this window
  bestFor: TaskType      // what type of work fits best here
}[]
```

This is fed directly into the brief generation prompt to help Claude make smarter scheduling decisions.

### Task 5: Data Export for Weekly Report (Stretch)
**File:** `lib/dataLayer.ts`

Build a function that formats the week's data into a shareable JSON summary:

```typescript
export function exportWeekSummary(tasks: Task[], northStars: NorthStars): {
  deepWorkHours: number
  tasksCompleted: number
  topStreak: number
  northStarProgress: Record<string, number>  // 0-100 per horizon
  mostProductiveDay: string
  biggestWin: string
}
```

---

## Teammate 4 — Information Systems

### Your Files
- Primary: `app/dashboard/page.tsx`, `components/*.tsx`
- Secondary: `app/pitch/page.tsx`, `data/demoSeed.ts`

### Task 1: Make the Dashboard Beautiful
**File:** `app/dashboard/page.tsx`

This is what judges see. Polish every detail:
- Add smooth tab transition animations
- Make the sleep stats card more visual (progress rings or bars instead of just numbers)
- Add a "Good morning" hero section at the top of the Brief tab with time + date
- Make the energy badge in the header animate when in peak window
- Ensure everything looks great on mobile (test on your phone!)

### Task 2: Real Confetti on Celebration
**File:** `components/CelebrationOverlay.tsx`

The current confetti uses CSS animation. Make it feel more explosive:
- More pieces (60+)
- Multiple colors
- Different shapes (rectangles, circles, stars)
- Sound effect if possible (optional — use Web Audio API)
- The task title should animate in with a big scale effect

### Task 3: Energy Curve Chart Polish
**File:** `components/EnergyCurveChart.tsx`

Make the chart more beautiful:
- Gradient fill under the energy line (green to transparent)
- Animated line drawing on first load
- Tooltip on hover showing exact values
- Current time marker should pulse/animate
- Zone labels should be more prominent

### Task 4: Demo Seed Data — Make It Vikas
**File:** `data/demoSeed.ts`

The demo tasks need to feel real and specific. Update them to reference actual things from the hackathon context:
- MLOps PR on ticket-forge
- LeetCode for Google interview
- CS6650 lecture notes
- Resolution Hacks pitch preparation
- Email to Amazon recruiter

Make the North Stars reflect real ambitions. Judges should feel like they're looking at a real person's day.

### Task 5: The Pitch Page
**File:** `app/pitch/page.tsx`

This already exists but polish it:
- Make the one-liner bigger and more dramatic
- Add a live clock showing "Built in X hours at Resolution Hacks"
- Add the team names properly (update teammate names)
- Add a "Live Demo →" button that links to /dashboard
- Make it look good on a phone screen — judges may hold it

### Task 6: Demo Script (Non-Code)
**Not a file — this is your verbal prep**

Memorize this exact 90-second demo flow:

1. *"This is Pulse. Every productivity tool tells you what to do. None of them know how you feel."*
2. Open the app. Show onboarding briefly. Skip to dashboard (use /demo to load seed data).
3. *"Vikas slept 6.2 hours last night. HRV of 42. Pulse has already analyzed his day."*
4. Click "Generate My Brief". Wait 3 seconds. *"Pulse reads his sleep, his hormone curve from Clair Health, his calendar, and his tasks."*
5. Show the brief. Read the consequence line out loud. *"Not a generic reminder — his actual stakes."*
6. Go to Tasks tab. Find "Submit MLOps PR". Click "Nudge Me". Wait. Read the nudge out loud.
7. Click "Done". CelebrationOverlay fires. *"Every completion connects back to his 5-year vision."*
8. Show North Stars tab. *"Everything he does today connects to these."*
9. *"This is what Pulse is. Your biology. Your goals. Your day. One coach."*

Total: 90 seconds. Practice it 3 times before judging.

---

## Timeline — Today at the Hackathon

| Time | What's happening |
|---|---|
| 9:00 AM | Arrive, check in, get seats together |
| 9:00–9:30 AM | Vikas briefs the team. Everyone reads this doc. Roles confirmed. |
| 9:30–10:00 AM | Book Andrii (Meta) slot — validate tech architecture |
| 10:00 AM–12:30 PM | Build in parallel — everyone on their own tasks |
| 12:30–1:30 PM | Lunch + integration — pull everyone's work together |
| 1:30–2:00 PM | Test full flow end-to-end. Fix any breaking bugs. |
| 2:00–2:30 PM | Show Weilyn (swsh — judge + mentor). Get feedback. Iterate. |
| 2:30–3:30 PM | Final polish. Record demo video. |
| 3:30–4:00 PM | Submit on time. Practice pitch. |
| 4:00–5:00 PM | Judging. Demo live. Win. |

---

## Communication During the Build

- Use a group chat (WhatsApp or iMessage)
- When you finish a task, say "Done: [task name]" in the chat
- If you're blocked, say "Blocked: [what's broken]" — don't sit on it for 30 mins
- Vikas is the integration point — when teammates finish features, Vikas pulls them in
- Use `/demo` page to test your changes without messing up other people's data

---

## Git Workflow

```bash
# Morning setup (everyone)
git clone [repo-url]
cd pulse
npm install

# Work on your features
git checkout -b [your-name]/[feature-name]
# e.g. git checkout -b sarah/energy-chart-polish

# Commit often
git add .
git commit -m "feat: [what you built]"
git push origin [your-branch]

# When ready to merge — tell Vikas
# Vikas reviews and merges to main
```

---

## If Something Breaks

1. Check the browser console for errors first
2. Check the terminal (Next.js dev server) for server errors
3. Common issues:
   - **"Cannot read properties of null"** → localStorage is empty, go to `/demo` and load data
   - **API route returning 500** → Check that `ANTHROPIC_API_KEY` is set in `.env.local`
   - **Styling looks wrong** → Check that you're using `pulse-*` color tokens, not raw hex values
   - **Page not found** → Check that the folder + `page.tsx` file exist in `app/`
4. If truly stuck — ask Vikas or ask Claude Code

---

*Team Build Plan v1.0 — Resolution Hacks 2026*
