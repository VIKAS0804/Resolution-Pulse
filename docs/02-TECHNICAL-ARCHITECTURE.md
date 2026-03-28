# Pulse — Technical Architecture
## How It's Built, Why It's Built This Way, and How to Extend It

---

## Overview

Pulse is a **Next.js 14** web application with a dark, mobile-first UI. It uses the **Claude API** as its AI brain, **localStorage** for data persistence (no database needed for the hackathon), and **mock data** to simulate Apple Health and Clair Health wearable inputs.

The architecture is intentionally simple — every decision was made to maximize build speed without sacrificing demo quality.

---

## Technology Stack

| Layer | Technology | Why |
|---|---|---|
| Framework | Next.js 14 (App Router) | Full-stack in one repo, API routes built in, fast dev server |
| Styling | Tailwind CSS | Utility-first, fast to build, consistent dark theme |
| AI Brain | Anthropic Claude API (claude-sonnet-4-6) | Best reasoning quality, fast, affordable |
| Data Storage | localStorage | Zero setup, instant, sufficient for demo |
| Language | TypeScript | Type safety catches bugs fast during rapid development |
| Deployment | Vercel | One command deploy, free tier, automatic HTTPS |
| Font | Inter (Google Fonts) | Clean, modern, readable on all screens |

---

## Project Structure

```
pulse/
│
├── app/                          # Next.js App Router pages
│   ├── layout.tsx                # Root layout — applies global styles + metadata
│   ├── page.tsx                  # Root — redirects to /onboarding or /dashboard
│   ├── globals.css               # Global styles, Tailwind imports, animations
│   ├── loading.tsx               # Global loading skeleton
│   ├── error.tsx                 # Global error boundary
│   ├── not-found.tsx             # 404 page
│   │
│   ├── onboarding/
│   │   └── page.tsx              # Step-by-step North Stars setup (6 steps)
│   │
│   ├── dashboard/
│   │   └── page.tsx              # Main app — 5 tabs: Brief, Tasks, Energy, Stars, Report
│   │
│   ├── tasks/
│   │   └── page.tsx              # Add new task page
│   │
│   ├── demo/
│   │   └── page.tsx              # Demo control panel (/demo) — for hackathon use
│   │
│   ├── pitch/
│   │   └── page.tsx              # Pitch summary page (/pitch) — for judges
│   │
│   └── api/                      # Next.js API routes (server-side Claude calls)
│       ├── brief/route.ts        # POST /api/brief — generates morning brief
│       ├── nudge/route.ts        # POST /api/nudge — generates consequence nudge
│       ├── schedule/route.ts     # POST /api/schedule — AI task time estimate
│       └── celebrate/route.ts   # POST /api/celebrate — task completion message
│
├── components/                   # Reusable React components
│   ├── EnergyCurveChart.tsx      # SVG energy/hormone curve visualization
│   ├── CelebrationOverlay.tsx    # Full-screen confetti + dopamine hit
│   ├── TaskCard.tsx              # Individual task card with nudge + complete
│   ├── NorthStarsSidebar.tsx     # Displays all 5 North Stars
│   └── WeeklyReport.tsx          # Weekly completion stats card
│
├── lib/                          # Core logic and utilities
│   ├── types.ts                  # ALL TypeScript interfaces and types
│   └── claude.ts                 # ALL Claude API calls (4 functions)
│
├── data/                         # Data layer
│   ├── mockBioData.ts            # Mock Apple Health + Clair hormone data
│   ├── mockCalendar.ts           # Mock Google Calendar events + free window finder
│   └── demoSeed.ts               # Demo data loader for hackathon presentation
│
├── docs/                         # This documentation folder
│
├── .env.local                    # Environment variables (API key here — never commit)
├── next.config.js                # Next.js configuration
├── tailwind.config.js            # Tailwind theme + custom Pulse colors
├── tsconfig.json                 # TypeScript configuration
└── package.json                  # Dependencies
```

---

## Data Flow

### App Initialization
```
User opens app (/)
    ↓
Check localStorage for pulse_north_stars
    ↓
Not found → /onboarding     Found → /dashboard
```

### Morning Brief Generation
```
Dashboard loads
    ↓
Check localStorage for cached brief (same date?)
    ↓
Cache hit → render brief        Cache miss → show "Generate" button
                                    ↓
                            User clicks "Generate My Brief"
                                    ↓
                            POST /api/brief
                            { northStars, tasks }
                                    ↓
                            API route calls Claude
                            (with sleep data + hormone data + tasks + north stars)
                                    ↓
                            Claude returns structured JSON brief
                                    ↓
                            Save to localStorage + render
```

### Nudge Flow
```
User clicks "Nudge Me" on a task
    ↓
POST /api/nudge
{ northStars, task }
    ↓
API route calls Claude
(with task details + current energy level + north stars)
    ↓
Claude returns NudgeMessage JSON
    ↓
Display nudge banner with pulsing red border
```

### Task Completion Flow
```
User clicks "Done" on a task
    ↓
Update task status → 'completed' in localStorage
    ↓
Show CelebrationOverlay (confetti + task title + north star connection)
    ↓
Auto-dismiss after 4 seconds
```

---

## The Claude API Integration

All Claude calls live in `lib/claude.ts`. The API client is initialized once at the top of the file. There are 4 functions:

### 1. `generateMorningBrief(northStars, sleep, hormones, tasks)`

**Purpose:** Creates the personalized daily plan.

**What Claude receives:**
- User's full name and 5 North Stars
- Last night's sleep data (hours, score, HRV, deep sleep %)
- Today's hormone curve (hourly energy levels)
- All pending tasks with types, deadlines, and carry counts

**What Claude returns (JSON):**
```typescript
{
  greeting: string           // Personal opening line
  sleepSummary: string       // What the sleep data means
  energyForecast: string     // When the peak windows are
  topTask: string            // The ONE thing to do first
  consequence: string        // What happens if they don't
  scheduledBlocks: [{        // Full day schedule
    startTime, endTime, label, type, energyRequired
  }]
  warnings: string[]         // Things to watch for today
  generatedAt: string        // ISO timestamp
}
```

**Caching:** Saved to localStorage with today's date. Only regenerates once per day unless manually cleared.

---

### 2. `generateNudge(northStars, task, hour, energyLevel)`

**Purpose:** Fires the consequence nudge for a specific task.

**What Claude receives:**
- User's name and North Stars
- The specific task (title, type, carry count, deadline)
- Current hour and energy level

**What Claude returns (JSON):**
```typescript
{
  id: string
  userName: string
  taskTitle: string
  consequence: string         // What they lose if they skip
  northStarConnection: string // How this connects to their vision
  urgency: 'low' | 'medium' | 'high' | 'critical'
  message: string             // The full nudge text — 2-3 sentences max
  generatedAt: string
}
```

**Tone guidance in prompt:** Direct, firm, believes in the user, references real stakes, no fluff.

---

### 3. `estimateTaskTime(title, description, type)`

**Purpose:** AI estimates how long a task will actually take.

**What Claude receives:** Task title, optional description, task type.

**What Claude returns:**
```typescript
{ minutes: number, reasoning: string }
```

Used in the Add Task page — user can see the AI estimate vs their own and choose which to use.

---

### 4. `generateCelebration(northStars, completedTask)`

**Purpose:** Personalized celebration message when a task is completed.

**What Claude receives:** User's name, completed task title, and the North Star it served.

**What Claude returns:** Plain text, 1-2 sentences. Used inside the CelebrationOverlay.

---

## localStorage Schema

Pulse uses localStorage as its database. All keys are defined as constants in `lib/types.ts` in the `STORAGE_KEYS` object.

| Key | Type | Contents |
|---|---|---|
| `pulse_north_stars` | `NorthStars` JSON | User's name + 5 goal horizons |
| `pulse_tasks` | `Task[]` JSON | Full task list with all metadata |
| `pulse_morning_brief` | `MorningBrief` JSON | Cached brief (today only) |
| `pulse_brief_date` | `string` | ISO date of last brief generation |
| `pulse_nudge_history` | `NudgeMessage[]` JSON | History of past nudges |

**Never hardcode these key strings.** Always import `STORAGE_KEYS` from `lib/types.ts`.

---

## TypeScript Types Reference

All types are defined in `lib/types.ts`. Import from there — never redefine inline.

### Core Types

**`NorthStars`** — The user's 5 goal horizons + name
```typescript
{ name, today, week, month, year, fiveYears }
```

**`Task`** — A single task with full metadata
```typescript
{
  id, title, description?,
  northStarKey,         // which NorthStar this serves
  type,                 // 'deep' | 'creative' | 'admin' | 'learning'
  priority,             // 'urgent' | 'high' | 'medium' | 'low'
  status,               // 'pending' | 'in_progress' | 'completed' | 'carried'
  estimatedMinutes,     // user's estimate
  aiEstimatedMinutes?,  // Claude's estimate
  deadline,             // ISO date
  scheduledFor?,        // ISO datetime — when Pulse placed it
  completedAt?,         // ISO datetime
  carriedCount,         // times postponed — drives nudge urgency
  createdAt
}
```

**`MorningBrief`** — Full daily plan from Claude
```typescript
{ greeting, sleepSummary, energyForecast, topTask, consequence, scheduledBlocks[], warnings[], generatedAt }
```

**`NudgeMessage`** — Consequence nudge from Claude
```typescript
{ id, userName, taskTitle, consequence, northStarConnection, urgency, message, generatedAt }
```

**`ScheduleBlock`** — One block in the day schedule
```typescript
{ startTime, endTime, label, type, taskId?, energyRequired }
```

---

## Mock Data Layer

### Apple Health Sleep Data (`data/mockBioData.ts`)

Simulates what Apple HealthKit exports for a given night:
- `hoursSlept` — total sleep time
- `sleepScore` — 0-100 composite score
- `deepSleepPercent` — percentage of deep/slow-wave sleep
- `remPercent` — percentage of REM sleep
- `heartRateAvg` — average bpm during sleep
- `hrv` — heart rate variability in ms (higher = better recovery)

**In production:** Replace with real HealthKit API data or Apple Health XML export parser.

### Clair Health Hormone Data (`data/mockBioData.ts`)

Simulates hourly hormone readings from a Clair wearable device:
- `energyLevel` — composite 0-100 score
- `cortisol` — normalized 0-100
- `testosterone` — normalized 0-100 (male profile)
- `focus` — derived focus capacity 0-100
- `creativity` — derived creativity capacity 0-100
- `mood` — mood score 0-100

The curve follows real male chronobiology: testosterone peaks 8-10 AM, post-lunch dip 1-3 PM, second wind 4-6 PM.

**In production:** Replace with real Clair Health API. Female profile should use estrogen/progesterone cycle data.

### Calendar Events (`data/mockCalendar.ts`)

Simulates Google Calendar / Apple Calendar events. Marked as `isFixed: true` — Pulse will never reschedule these because they involve other people.

**In production:** Use Google Calendar API v3 (`events.list`) with OAuth2 to pull real events.

---

## Color System

All colors are defined in `tailwind.config.js` under the `pulse` namespace:

| Token | Hex | Usage |
|---|---|---|
| `pulse-bg` | `#0a0a0f` | Main background |
| `pulse-card` | `#13131a` | Card backgrounds |
| `pulse-border` | `#1e1e2e` | Borders, dividers |
| `pulse-accent` | `#7c3aed` | Primary purple — buttons, highlights |
| `pulse-accentLight` | `#a78bfa` | Light purple — labels, secondary text |
| `pulse-green` | `#10b981` | Success, completion, high energy |
| `pulse-yellow` | `#f59e0b` | Warning, medium energy, carried tasks |
| `pulse-red` | `#ef4444` | Urgent, nudge border, low energy |
| `pulse-text` | `#e2e8f0` | Primary text |
| `pulse-muted` | `#64748b` | Secondary text, labels |

**Always use these tokens.** Never hardcode hex values in components.

---

## Animation Classes

Defined globally in `app/globals.css`:

| Class | Effect | Use When |
|---|---|---|
| `.pulse-glow` | Breathing purple glow | Logo, primary CTA buttons |
| `.slide-up` | Fade in from below | Cards appearing, brief loading |
| `.nudge-pulse` | Red border pulsing | Active nudge banner |
| `.celebrate` | Scale bounce in | Celebration overlay |
| `.fade-in` | Simple opacity fade | General content appearing |
| `.pop-in` | Scale + fade | Badges, modals |

---

## API Routes Reference

All routes are in `app/api/*/route.ts`. They are Next.js Route Handlers (App Router style).

| Route | Method | Request Body | Response |
|---|---|---|---|
| `/api/brief` | POST | `{ northStars, tasks }` | `{ brief: MorningBrief }` |
| `/api/nudge` | POST | `{ northStars, task }` | `{ nudge: NudgeMessage }` |
| `/api/schedule` | POST | `{ title, description, type }` | `{ estimate: { minutes, reasoning } }` |
| `/api/celebrate` | POST | `{ northStars, task }` | `{ message: string }` |

All routes:
- Validate required fields and return 400 if missing
- Wrap in try/catch and return 500 on error
- Log errors to console with route prefix for easy debugging

---

## Running Locally

```bash
# 1. Install dependencies
cd pulse
npm install

# 2. Add your Anthropic API key
# Open .env.local and replace the placeholder:
ANTHROPIC_API_KEY=sk-ant-api03-your-key-here

# 3. Start development server
npm run dev

# 4. Open in browser
open http://localhost:3000
```

---

## Deploying to Vercel

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy (run from pulse/ directory)
vercel

# Add environment variable in Vercel dashboard:
# Settings → Environment Variables → ANTHROPIC_API_KEY
```

After deploying, your app will be live at `https://pulse-[hash].vercel.app`.

---

## Resetting for Demo

Visit `localhost:3000/demo` for the demo control panel. You can:
- Load pre-seeded demo data (5 realistic tasks, Vikas's profile)
- Clear the cached brief to force regeneration
- Full reset back to onboarding
- Jump directly to dashboard

Or in browser console:
```javascript
// Load demo data
import('/data/demoSeed').then(m => m.loadDemoData())

// Clear everything
localStorage.clear()
```

---

*Technical Architecture v1.0 — Resolution Hacks 2026*
