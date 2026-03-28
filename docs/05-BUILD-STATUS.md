# Pulse — Complete Build Status
## Every File, Every Feature — Updated Post-Refactor

**Last Updated:** March 28, 2026 — Pre-hackathon (post Apple Health migration)
**Status:** Foundation + core features complete. UI polish needed.

---

## Legend
- ✅ Done and working
- 🔨 Built but needs integration/testing
- ❌ Not started — build today
- 🔁 Post-hackathon

---

## Critical First Step
- [ ] Add real `ANTHROPIC_API_KEY` to `.env.local` — **NOTHING WORKS WITHOUT THIS**

---

## Infrastructure
| Item | Status | Notes |
|---|---|---|
| Next.js 14 + TypeScript + Tailwind | ✅ | Running |
| Pulse color system | ✅ | 10 tokens in tailwind.config.js |
| Global animations | ✅ | All in globals.css |
| Error/404/Loading pages | ✅ | |
| Vercel deployment | ❌ | Do before submission |

---

## Data Layer
| File | Status | Owner | Notes |
|---|---|---|---|
| `data/appleHealthData.ts` | ✅ | Vikas | PRIMARY bio data file. Apple Health only. Clair removed. |
| `data/mockBioData.ts` | ✅ | Vikas | Compatibility shim — redirects to appleHealthData.ts |
| `data/mockCalendar.ts` | ✅ | Teammate 3 | Add more realistic events |
| `data/demoSeed.ts` | ✅ | Teammate 4 | Update with realistic Vikas tasks |

---

## Core Logic
| File | Status | Owner | Notes |
|---|---|---|---|
| `lib/types.ts` | ✅ | Vikas | All types. Includes LookaheadEntry, CarryIntelligenceCheck, BehavioralInsight |
| `lib/claude.ts` | ✅ | Vikas | 7 functions. Apple Health only. No Clair. |
| `lib/scheduler.ts` | ✅ | Vikas | Priority formula, carry intelligence, 3-day lookahead, auto-nudge logic |

---

## API Routes
| Route | Status | Notes |
|---|---|---|
| `POST /api/brief` | ✅ | Updated to use appleHealthData.ts |
| `POST /api/nudge` | ✅ | Energy from Apple Health sleep, not Clair |
| `POST /api/schedule` | ✅ | AI time estimate |
| `POST /api/celebrate` | ✅ | Task completion message |
| `POST /api/carry-check` | ✅ | NEW — fires at carriedCount >= 3 |
| `POST /api/patterns` | ✅ | NEW — behavioral analysis + weekly summary |

---

## Pages
| Page | Status | Notes |
|---|---|---|
| `/onboarding` | ✅ | 6-step North Stars flow |
| `/dashboard` | 🔨 | Needs update to use new appleHealthData.ts imports + auto-nudge poll |
| `/tasks` | ✅ | Full form, AI estimate |
| `/demo` | ✅ | Demo controls |
| `/pitch` | ✅ | Needs team names |

---

## Components
| Component | Status | Notes |
|---|---|---|
| `EnergyCurveChart` | 🔨 | Needs update: use deriveEnergyFromSleep() not mockHormoneData |
| `CelebrationOverlay` | ✅ | Polish: more confetti |
| `TaskCard` | ✅ | Shows carry count, escalation styling |
| `NorthStarsSidebar` | ✅ | |
| `WeeklyReport` | 🔨 | Add behavioral insights display |

---

## New Features Built Today (to integrate)

### Auto-Nudge Polling (Data Engineer)
Wire the polling loop in dashboard/page.tsx:
```typescript
// Add to dashboard useEffect
useEffect(() => {
  const interval = setInterval(async () => {
    const lastNudgeTime = localStorage.getItem(STORAGE_KEYS.LAST_NUDGE_TIME)
    const { getNextNudgeTarget } = await import('../../lib/scheduler')
    const target = getNextNudgeTarget(tasks, mockLastNightSleep, lastNudgeTime)
    if (target && northStars) {
      // Fetch nudge for target task
      // Show nudge banner
      localStorage.setItem(STORAGE_KEYS.LAST_NUDGE_TIME, new Date().toISOString())
    }
  }, 15 * 60 * 1000) // every 15 minutes
  return () => clearInterval(interval)
}, [tasks, northStars])
```

### Carry Intelligence Dialog (IS Person)
When a task has carriedCount >= 3, show a dialog before scheduling it:
- "You've carried '[task]' 3 times. Is this still real?"
- 3 buttons: Keep as-is | Reschedule | Delete
- Call /api/carry-check to get Claude's suggestion
- Show Claude's suggestion as the default

### 3-Day Lookahead Section (IS Person)
In the Morning Brief tab, add a section below the schedule:
- "Prep for upcoming tasks"
- Shows LookaheadEntry items from brief.lookahead
- Small, non-alarming — just gentle prep suggestions

---

## Pre-Submission Checklist
- [ ] ANTHROPIC_API_KEY in .env.local
- [ ] `npm run dev` runs without errors
- [ ] All 6 API routes tested (brief, nudge, schedule, celebrate, carry-check, patterns)
- [ ] Demo data loads via /demo
- [ ] Morning brief generates correctly
- [ ] Nudge generates correctly with Apple Health energy level
- [ ] Carry check fires for tasks carried 3+ times
- [ ] Celebration overlay fires on task completion
- [ ] EnergyCurveChart uses deriveEnergyFromSleep() data
- [ ] No Clair Health references in any user-facing UI
- [ ] App deployed to Vercel with production API key
- [ ] GitHub repo public with clean commit history
- [ ] Demo video recorded (90 seconds)
- [ ] One-sentence project description written
- [ ] Team in Discord

---

## Files With Clair References — All Must Be Cleaned
- [x] `data/appleHealthData.ts` — Apple Health only ✅
- [x] `data/mockBioData.ts` — now a compat shim ✅
- [x] `lib/claude.ts` — all prompts say "Apple Health" ✅
- [x] `app/api/brief/route.ts` — uses appleHealthData ✅
- [x] `app/api/nudge/route.ts` — uses appleHealthData ✅
- [ ] `app/dashboard/page.tsx` — remove Clair section in Energy tab ← **Teammate 4**
- [ ] `components/EnergyCurveChart.tsx` — update data import ← **Teammate 4**
- [ ] `app/pitch/page.tsx` — update data sources section ← **Teammate 4**
- [ ] `docs/04-DEMO-AND-PITCH.md` — remove Clair from pitch ← **Teammate 4**

---

*Build Status v2.0 — Post Apple Health migration*
