# Pulse — Demo & Pitch Guide
## How to Present, What to Say, and How to Win

---

## The Judging Criteria (Memorize This)

Pulse will be judged on four criteria. Here is exactly how we score on each:

| Criteria | What Judges Look For | How Pulse Wins |
|---|---|---|
| **Originality** | Is this genuinely new? Does it solve a problem in a way that hasn't been done? | Proactive bio-aware scheduling + consequence nudges do not exist as a consumer product anywhere |
| **Technical Depth** | Did they build something real? Is there meaningful AI/tech? | Claude API + chronobiology model + multi-source data integration + real scheduling logic |
| **User Experience** | Does the demo feel polished? Would a real person use this? | Dark, mobile-first, clean, emotional — the nudge and celebration hit hard |
| **Real-World Impact** | Does this solve a real, large problem? | Every human being with goals and limited time needs this. That is every human being. |

---

## The Judges

### Weilyn Chong — Co-Founder, swsh (MOST IMPORTANT)
- She is both a **mentor AND a judge**
- Princeton CS + Economics background — technically literate
- Founder mindset — cares about market, story, and team conviction
- Built swsh: a platform about capturing real human moments and community
- **What will resonate with her:** The social layer (accountability partners, streaks), the personal story behind the idea, the market size, the team's belief in the product
- **Book her at 2:00 PM.** Show her a working demo. Ask: *"Does the nudge feel right? Is there anything about the social layer you'd change?"*

### Ritwik Pavan — CBO, Fragile
- Operator and business-focused
- Fragile is about making hardware accessible — flexible ownership, financing, distribution
- Backed by Khosla Ventures, Lightspeed, Benchmark
- **What will resonate with him:** The business model, the moat (data flywheel), the path to wearable hardware partnerships (Eight Sleep, Clair)
- **If you talk to him:** Emphasize that Pulse is the software layer that makes health hardware meaningful. Clair and Eight Sleep need an app that actually uses their data — Pulse is it.

### Andrii Olefirenko — Senior Engineer, Meta
- Technical depth matters to him more than story
- **What will resonate with him:** The architecture decisions, the AI prompt engineering, the chronobiology model, the data pipeline design
- **Book him at 10:00 AM** to validate your tech before building. Ask: *"Does this architecture make sense? Any technical red flags?"*

---

## The Pitch — Word for Word

### Opening (10 seconds)
*"Every productivity tool tells you WHAT to do. None of them know HOW you feel right now. That's the problem Pulse solves."*

### The Demo (60 seconds)
*(Run through the demo flow described below)*

### The Close (20 seconds)
*"We built Pulse in 9 hours. But this isn't a hackathon project — this is a real problem that every student, every professional, every person with goals and limited time faces every single day. The wearable data is already being collected. The AI is already good enough. Nobody has connected them. We did."*

---

## The 90-Second Demo Flow

Practice this until it's muscle memory. Every second counts.

### Before You Start
- Open `localhost:3000/demo` and click "Load Demo Data"
- Clear the cached brief (so it generates live — judges need to see it work)
- Have the app open at `/dashboard` — Brief tab selected
- Your phone or laptop screen should be visible to judges

### Step 1 — Sleep Card (10 seconds)
*"Vikas slept 6.2 hours last night. HRV of 42. Sleep score 68 out of 100."*

Point to the sleep stats card. Let it sink in.

*"Pulse has already read this data and analyzed his entire day."*

### Step 2 — Generate the Brief (20 seconds)
Click "Generate My Brief".

While it loads (3-5 seconds): *"Pulse is reading his hormone curve from Clair Health, his calendar, his task list, and his 5 North Stars — the goals that drive everything he does."*

Brief appears.

Read the consequence line out loud — slowly, clearly: *"[read brief.consequence exactly as generated]"*

*"Not a generic reminder. His actual stakes. His actual goals."*

### Step 3 — The Nudge (20 seconds)
Click the Tasks tab. Find "Submit MLOps PR" (carried 1 time).

Click "Nudge Me".

While it loads: *"This task has been carried once. Pulse knows that."*

Nudge appears. Read it out loud. Let it land.

*"This is what makes Pulse different. It doesn't remind you. It coaches you."*

### Step 4 — Celebration (10 seconds)
Click "Done" on the MLOps PR task.

CelebrationOverlay fires.

*"Every completion connects back to his 5-year vision."*

Dismiss the overlay.

### Step 5 — North Stars (10 seconds)
Click the Stars tab. Show all 5 horizons.

*"Today. This week. This month. This year. Five years. Every task connects to one of these. Nothing you do in Pulse is disconnected from where you're going."*

### Close (10 seconds)
*"Pulse. Your biology. Your goals. Your coach. Built tonight at Resolution Hacks."*

---

## Questions Judges Will Ask — With Your Answers

### "How is this different from Notion or Todoist?"
*"Notion and Todoist are passive — you tell them what to do, they show it back to you. They have no idea who you are or what your goals are. Pulse is proactive — it comes to you, knows your biology, knows your 5-year vision, and coaches you in real time. The difference is between a calendar and a coach."*

### "What data do you actually use?"
*"Apple Health for sleep data — sleep score, HRV, deep sleep percentage. Clair Health for hormone data — an hourly energy and focus curve. Google Calendar for fixed commitments. Claude AI for reasoning, brief generation, and consequence nudges. The user's own North Stars and task list."*

### "Why would users trust this with their health data?"
*"The same reason people trust Apple Health and Fitbit. Health data is already being collected by wearables. The question isn't whether to collect it — it's whether to use it. Pulse uses it to help you, not to sell ads. Anthropic's Claude handles reasoning, not data storage."*

### "What's the business model?"
*"Free tier with basic features. Pro at $9.99/month for the full experience — all 5 North Stars, unlimited tasks, nudges, social layer, weekly reports. Team tier at $4.99/user for shared accountability. The moat is the data flywheel — the longer you use Pulse, the better it knows you, and the harder it is to switch."*

### "Is this just a ChatGPT wrapper?"
*"No. ChatGPT is reactive — you ask, it answers. It forgets you the moment you close the chat. Pulse has persistent knowledge of your goals, your behavioral history, your biology, and your schedule. The AI is one component in a larger system that includes chronobiology modeling, data pipeline integration, and proactive scheduling. The prompts are also highly engineered — every nudge references the user's actual name, tasks, history, and stakes."*

### "How do you get the Clair / Eight Sleep data?"
*"For the hackathon, we're using simulated data that follows real chronobiology research. In production, we integrate directly with Clair's wearable API and Apple HealthKit. Both companies have APIs available for partners. We'd pursue those partnerships as our first B2B relationships."*

### "Who is your user?"
*"First market: college students and grad students — ages 20-28, high goal density, high time pressure, very familiar with apps. We're literally in that market right now. Then early-career professionals, founders, anyone who has ever said 'I'll do it tomorrow.' The TAM is enormous — this is a universal human problem."*

---

## Sponsor Tie-Ins (Say These If Relevant)

If a sponsor rep is in the room or judging:

**Eight Sleep:** *"Eight Sleep's sleep score is one of the two biological inputs Pulse runs on. We're essentially building the software that makes Eight Sleep data actionable — not just a number you look at, but a system that adjusts your entire day based on it."*

**Clair Health:** *"Clair gives us the hormone data that powers the energy curve. Without Clair, we're guessing at your energy. With Clair, we know it. Pulse is the application layer that makes Clair's hardware meaningful."*

**Duckbill:** *"Duckbill is about AI taking action in the real world so humans don't have to. Pulse is that for your schedule — instead of you figuring out when to do what, Pulse figures it out and tells you. Same philosophy, applied to personal productivity."*

**Resolution:** *"Resolution helps young adults navigate relationships, health, and careers with AI. Pulse is exactly that — an AI that knows your health data, your career goals, and the relationships between your daily tasks and your biggest dreams. We built Resolution's vision."*

---

## The One-Sentence Project Description

*(Required for submission)*

> **"Pulse is an AI life coach that reads your sleep and hormone data overnight, builds a personalized daily schedule around your biology and goals, and sends consequence-driven nudges to keep you accountable throughout the day."**

---

## After the Hackathon

Whether you win or not, Pulse is a real idea worth pursuing. Next steps:

1. **Get a `.com` domain** — pulse.ai, getpulse.app, or similar
2. **Build the iOS app** — React Native or Swift, integrates with HealthKit directly
3. **Apply to YC** — The problem is universal, the team is technical, the timing is perfect
4. **Reach out to Clair and Eight Sleep** — After the hackathon, email their BD teams about a data partnership
5. **Launch a waitlist** — Post on Twitter/X tonight with the demo video

---

*Demo & Pitch Guide v1.0 — Resolution Hacks 2026*
