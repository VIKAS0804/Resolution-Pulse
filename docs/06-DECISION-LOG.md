# Pulse — Decision Log
## Every major product and technical decision, with full reasoning.
## Read this before changing anything significant.

---

## How to use this file

Every decision in this log follows the format:
- **Decision:** What was decided
- **Date:** When (approximate)
- **Reasoning:** Why this choice was made
- **Alternatives rejected:** What else was considered and why it was not chosen
- **Impact:** What files/features this affects

If you make a significant decision during the hackathon, add it here.
This file is what an LLM reads to understand *why* the codebase is structured the way it is.

---

## DECISION 001 — Apple Health as sole biological data source

**Decision:** Pulse uses ONLY Apple Health (HealthKit) data for biological inputs. Clair Health has been removed.

**Reasoning:**
1. Apple Health is available on every iPhone with no additional hardware purchase
2. Clair Health requires users to own a specific wearable device — this creates onboarding friction and a hardware dependency that makes Pulse inaccessible to most users
3. Apple HealthKit captures sleep score, HRV, deep sleep %, REM %, heart rate during sleep, and respiratory rate — these 5-6 metrics are sufficient to derive an accurate hourly energy curve using established chronobiology models
4. The energy curve derived from Apple Health sleep data is MORE actionable than raw hormone values, because it's calibrated to the user's actual recovery state
5. Clair can be added as an optional enhancement post-MVP for users who own the device — it should never be a dependency

**Alternatives rejected:**
- Clair Health API: Requires hardware, not universal, adds external dependency
- Oura Ring API: Also requires hardware, niche audience
- Manual user input (rate your energy 1-10): Too friction-heavy, unreliable, subjective

**Impact:**
- `data/appleHealthData.ts` — NEW primary data file (replaces Clair references)
- `data/mockBioData.ts` — now a compatibility shim, redirects to appleHealthData.ts
- `lib/claude.ts` — all prompts reference "Apple Health" not "Clair Health"
- `app/api/brief/route.ts` — uses mockLastNightSleep from appleHealthData.ts
- `app/api/nudge/route.ts` — energy level derived from sleep, not Clair
- All UI components — remove Clair Health branding from energy displays
- `docs/01-PRODUCT-VISION.md` — updated to reflect Apple Health only

---

## DECISION 002 — 5 fixed North Star horizons, not free-form goals

**Decision:** Users set exactly 5 goals at fixed horizons: Today, Week, Month, Year, 5 Years.

**Reasoning:**
1. Free-form goals are too unpredictable for reliable prompt engineering — Claude can't reason about tradeoffs between goals if they're arbitrary
2. Fixed horizons create a natural hierarchy: today serves week, week serves month, etc. — this chain of meaning is the core of Pulse's value proposition
3. The 5-year horizon forces the user to think long-term, which is what makes the nudge consequences feel real ("you're risking your 5-year vision")
4. Goals change — the weekly review will prompt the user to update them. But the structure stays the same.

**Alternatives rejected:**
- Free-form goal list: Too unpredictable, hard to reason about in prompts
- Single goal only: Too reductive, doesn't capture the multi-horizon nature of ambition
- Tags/categories: Too complex for initial onboarding

**Impact:**
- `lib/types.ts` — NorthStars interface with 5 fixed keys
- `app/onboarding/page.tsx` — 6-step flow (name + 5 stars)
- All Claude prompts — always receive full 5-star context
- `components/NorthStarsSidebar.tsx` — displays all 5

---

## DECISION 003 — Meetings are never moved. Tasks are.

**Decision:** Calendar events marked isFixed: true (meetings, classes, appointments involving other people) are NEVER rescheduled by Pulse. Only user-owned tasks are scheduled in free windows.

**Reasoning:**
1. Moving a meeting affects other people's schedules — Pulse has no right to do this
2. Users would immediately distrust Pulse if it moved meetings
3. The product promise is "Pulse optimizes YOUR time around your fixed commitments" — fixed commitments are input, not output
4. This is a clear user expectation: "you cannot move meetings"

**Alternatives rejected:**
- Moving all events: Breaks other people's schedules, unacceptable
- Suggesting meeting reschedules: Could be a future feature for user to act on manually

**Impact:**
- `data/mockCalendar.ts` — all events have `isFixed: boolean`
- `lib/scheduler.ts` — optimizeSchedule() never touches isFixed: true events
- `lib/claude.ts` — brief prompt explicitly states "NEVER schedule tasks during fixed calendar events"
- `app/tasks/page.tsx` — note in UI: "Pulse will schedule tasks in your free windows"

---

## DECISION 004 — Carry intelligence escalation at 3+ carries

**Decision:** Tasks carried (postponed) 1-2 times get urgent badges and escalated nudges. At 3+ carries, Pulse triggers a "Is this still real?" check.

**Reasoning:**
1. Carrying a task once is human — priorities shift
2. Carrying it twice is a warning — something is wrong (task too big, unclear, or unwanted)
3. Carrying it three times means Pulse should intervene — the user is either avoiding the task, the task is too vague, or it's no longer relevant
4. Silently re-scheduling carried tasks forever creates a graveyard of zombie tasks that erodes trust in the system
5. The "Is this still real?" dialog forces the user to make a real decision: keep, reschedule to a specific date, or delete

**Carry escalation rules:**
- carriedCount = 0 → normal scheduling, no badge
- carriedCount = 1 → orange "Carried 1×" badge, normal nudge
- carriedCount = 2 → nudge urgency = 'high', priority boosted +8
- carriedCount >= 3 → trigger CarryIntelligenceCheck via /api/carry-check

**Alternatives rejected:**
- Infinite silent re-scheduling: Creates task graveyard, users stop trusting the list
- Hard delete after 3 carries: Too aggressive, user loses work
- Just show a badge: Not actionable enough

**Impact:**
- `lib/types.ts` — Task.carriedCount field + CarryIntelligenceCheck interface
- `lib/scheduler.ts` — computePriorityScore() adds 8 pts per carry, getTasksNeedingCarryCheck()
- `lib/claude.ts` — generateCarryCheck() function + escalation in generateNudge()
- `app/api/carry-check/route.ts` — new API route
- `components/TaskCard.tsx` — shows carry badge and escalated styling

---

## DECISION 005 — 3-day lookahead planning

**Decision:** Pulse plans 3 days ahead and suggests small prep actions TODAY for tasks due in 2-3 days.

**Reasoning (direct from product discussion):**
"I should adjust my previous day and the day before that better so I can do a task better after 2 days." — Vikas

This is the insight that separates Pulse from a to-do app. A to-do app shows you what's due. Pulse tells you what to do TODAY so that the task due Thursday is actually achievable on Thursday.

**Implementation:**
- Task due in 3 days → prep action suggested today (outline key steps, 15 min)
- Task due in 2 days → prep action tonight (skim material, gather resources)
- Task due tomorrow → handled as urgent in the brief directly

**Alternatives rejected:**
- Only showing today's tasks: Reactive, misses the multi-day optimization opportunity
- Showing full week ahead: Too overwhelming, decision fatigue

**Impact:**
- `lib/types.ts` — LookaheadEntry interface
- `lib/scheduler.ts` — generateLookaheadEntries() function
- `lib/claude.ts` — generateMorningBrief() includes lookahead context and returns lookahead array
- `app/dashboard/page.tsx` — morning brief displays lookahead prep actions

---

## DECISION 006 — Auto-nudge polling, not push notifications (hackathon)

**Decision:** For the hackathon, auto-nudges are implemented as a client-side polling loop (every 15 minutes) rather than server-sent push notifications.

**Reasoning:**
1. Push notifications require service workers, APNS/FCM registration, and backend infrastructure — too complex for 9-hour hackathon
2. A 15-minute polling loop achieves the same demo effect: the app checks if a nudge should fire and shows it as a banner
3. In production, this would be replaced with iOS push notifications via APNS

**Polling logic (in lib/scheduler.ts → shouldFireNudge()):**
- Only fires between 8 AM and 9 PM
- Minimum 30 minutes between nudges (prevents spam)
- Only fires if current energy window matches task type
- Always fires for urgent/carried tasks during any productive window

**Alternatives rejected:**
- WebSockets: Overkill for hackathon
- Server-sent events: Requires persistent connection, unnecessary complexity
- Manual "Nudge Me" button only: Misses the proactive promise of Pulse

**Impact:**
- `lib/scheduler.ts` — shouldFireNudge(), getNextNudgeTarget()
- `app/dashboard/page.tsx` — useEffect polling loop (to be implemented by Data Engineer)
- `lib/types.ts` — STORAGE_KEYS.LAST_NUDGE_TIME for spam prevention

---

## DECISION 007 — localStorage as database (hackathon only)

**Decision:** All data persists in browser localStorage. No server-side database for the hackathon.

**Reasoning:**
1. Zero setup time — no Supabase, PlanetScale, or Firebase configuration needed
2. Works offline
3. No data privacy concerns during development
4. Sufficient for a single-user demo

**Post-hackathon migration:**
- User auth: Clerk or Supabase Auth
- Database: Supabase (Postgres) — tasks, north stars, sleep history
- File storage: None needed initially

**Impact:**
- All STORAGE_KEYS constants in lib/types.ts
- All localStorage.getItem/setItem calls in dashboard and tasks pages
- Data is per-browser — no cross-device sync in current version

---

## DECISION 008 — Claude API on server-side only (API routes)

**Decision:** The Anthropic API key is NEVER exposed to the browser. All Claude calls go through Next.js API routes in app/api/*.

**Reasoning:**
1. Security — exposing an API key in client-side code allows anyone to use it
2. Rate limiting — server-side calls can be rate-limited more easily
3. Prompt privacy — system prompts with user data should not be visible in browser network tab

**Implementation:**
- ANTHROPIC_API_KEY lives in .env.local (never committed to git)
- Components call /api/brief, /api/nudge, etc. via fetch()
- API routes import from lib/claude.ts which uses process.env.ANTHROPIC_API_KEY

**Impact:**
- .env.local — API key stored here
- .gitignore — .env.local excluded from git
- lib/claude.ts — Anthropic client uses process.env (server only)
- All API routes in app/api/

---

*Decision Log v1.0 — Resolution Hacks 2026*
*Last updated: March 28, 2026*
