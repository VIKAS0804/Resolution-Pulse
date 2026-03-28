# Pulse — Product Vision
## The Complete Idea, From First Principle to Company

---

## The Origin

This idea came from a real, lived experience.

Every person has two versions of themselves:

**Who they want to be** — productive, focused, hitting their goals, sleeping well, making progress on what actually matters to their future.

**Who they actually are at 11 PM** — doom scrolling Instagram, gaming, watching YouTube, telling themselves "I'll do it tomorrow." And when tomorrow comes, the cycle repeats.

The gap between those two people is not a discipline problem. It is not a motivation problem. It is a **systems problem** — specifically, the complete absence of a system that connects your biology, your time, and your goals into one coherent, proactive engine.

Every existing productivity tool fails because it is **reactive**. You open it. You ask it something. It responds. Then you close it and go back to Instagram.

**Pulse is different. Pulse is proactive.** It knows your schedule before you check it. It knows your energy before you feel it. It knows what you should be doing right now, why it matters to your biggest goals, and exactly what you are risking by doing anything else instead.

---

## The Core Problem — In Depth

### Problem 1: Your Tools Are Blind to Your Biology

You have 8–9 hours of productive time per day. But not all hours are equal.

Science is clear on this — it's called **chronobiology**. Your body runs on predictable hormonal rhythms that determine when you are best at different types of work:

- **Testosterone peaks 7–10 AM** → best for analytical deep work, coding, hard decisions
- **Cortisol rises with it** → drives focus and urgency
- **Post-lunch dip 1–3 PM** → cognitive performance drops 20–30%, worst time for hard work
- **Second wind 4–6 PM** → good for creative work, light coding, ideation
- **Cortisol drops 8 PM+** → your body wants to wind down but your brain tricks you into "one more video"

Google Calendar doesn't know this. Notion doesn't know this. Your to-do list doesn't know this. They all treat 9 AM and 11 PM as identical. **They are not.**

### Problem 2: Your Goals Live Nowhere

You have big dreams. You want to work at Google. You want to ship your startup. You want to get fit, or learn a language, or finish your thesis.

But those dreams exist only in your head — vague, unconnected to your Tuesday afternoon. Nothing in your daily workflow bridges "submit this PR" to "become a Staff Engineer." The tasks exist. The dream exists. The bridge does not.

### Problem 3: Accountability Has No Teeth

To-do apps tell you what you haven't done. They don't tell you **what it costs you** to not do it. There is no consequence framing. No coach calling you out. No one who knows your actual stakes.

When your phone says "🔔 Reminder: LeetCode practice" you dismiss it without a second thought. When Pulse says *"Vikas, you have 45 minutes before lunch. If you skip LeetCode today that's the 4th day in a row — your Google dream has a real deadline and you're moving away from it"* — that hits differently.

### Problem 4: Recovery Time Is Invisible

You don't just do tasks one after another. Good work requires recovery. Deep work depletes you. Bad sleep compounds. A task that takes 2 hours when you're rested takes 5 hours when you're running on 5 hours of sleep and haven't eaten well.

No tool accounts for this. Pulse does — because it reads your sleep score and hormone data every morning and adjusts your entire plan accordingly.

---

## The Solution — What Pulse Does

Pulse is a **proactive AI life coach** that does four things:

### 1. The Morning Brief

Before you open the app, Pulse has already:
- Read your sleep quality from Apple Health (hours, sleep score, HRV, deep sleep %)
- Estimated your hormone and energy curve for today from Clair Health
- Scanned your calendar for fixed commitments
- Looked at your full task list and deadlines
- Cross-referenced everything against your 5 North Stars

When you open the app, you receive a **60-second personalized brief**. Not generic. Not motivational fluff. Your name, your data, your stakes:

> *"Vikas, you slept 6.2 hours with an HRV of 42 — you're at about 70% today. Your peak focus window is 9–11 AM. I've scheduled your MLOps PR in that window. Your sprint review is at 2 PM which is during your dip — that's fine, it's a meeting. One thing: avoid scheduling any hard decisions after 3 PM today. Your most important task right now is opening that PR."*

This brief is generated fresh every morning by Claude, personalized to the user's actual data.

### 2. The Consequence Nudge

Throughout the day, Pulse watches your schedule. When you should be working but the time is passing, it sends a **consequence nudge** — not a generic reminder, but a coach intervention:

> *"Vikas, open your MLOps PR RIGHT NOW. You have 45 minutes before lunch. If you skip this, your PR won't be ready by Friday and that internship application loses its strongest signal. This task has been carried twice already."*

The nudge works because it:
- Uses your actual name (makes it impossible to ignore)
- Names the specific task (no ambiguity)
- States the real consequence (connects to your actual goals)
- References your history (carried count — adds accountability)

This is the feature that makes Pulse different from every app that exists. It's not a notification. It's a coach who knows you.

### 3. The 5 North Stars

On signup, every Pulse user sets 5 goal horizons — their North Stars:

| Horizon | Example |
|---|---|
| **Today** | Ship the Pulse MVP and win the hackathon |
| **This Week** | Complete 20 LeetCode problems and submit MLOps PR |
| **This Month** | Land a Google or Amazon internship interview |
| **This Year** | Get a full-time offer at a top tech company |
| **5 Years** | Be a Staff Engineer building distributed systems at scale |

Every task the user adds must be connected to one of these North Stars. Every nudge references the relevant North Star. Every celebration connects the completed task to the bigger vision.

This creates a **chain of meaning** from the smallest task to the biggest dream. When you complete a 45-minute LeetCode session, Pulse says: *"One step closer to your yearly goal — that Google offer."* That dopamine hit is real, earned, and compounding.

### 4. The Chronobiology Engine

Pulse assigns tasks to energy windows based on the science of when your body is best suited for different types of work:

| Window | Time | Biology | Best For |
|---|---|---|---|
| Peak Focus | 9–11 AM | Testosterone peak, cortisol optimal | Deep coding, hard problems, writing |
| Light Work | 11 AM–12 PM | Focus tapering | Emails, planning, reviews |
| Low Energy | 1–3 PM | Post-lunch cortisol dip | Meetings, calls, passive work |
| Creative Window | 4–6 PM | Second wind, dopamine rising | Creative tasks, LeetCode, design |
| Wind Down | 7–9 PM | Cortisol dropping | Light reading, journaling |
| Rest Time | 9 PM+ | Recovery mode | Nothing hard — protect this |

Pulse adjusts this curve daily based on last night's sleep score. A poor sleep night means the peak window starts later and lasts shorter. A great sleep night means Pulse can push harder tasks into the afternoon.

---

## The North Star Tracking System — In Depth

### Why 5 Horizons?

Most people either think only about today (reactive) or only about the distant future (dreaming). Neither works alone.

The 5-horizon system creates **nested accountability**:
- Today's task must serve this week's goal
- This week's goal must serve this month's milestone
- This month's milestone must serve this year's goal
- This year's goal must move toward the 5-year vision

Every time you complete a task, Pulse shows you exactly which horizon it served. Every time you postpone a task, Pulse shows you which horizon is at risk.

### The Behavioral Learning Loop

Pulse tracks what you actually do versus what you planned:
- Which tasks you complete on time
- Which tasks you carry (postpone)
- Which types of work you do vs avoid
- When during the day you actually get things done

Over time, Pulse builds a **behavioral profile** — not what you say you'll do, but what you actually do. It uses this to:
- Adjust nudge timing (you respond better at 10 AM than 2 PM)
- Recalibrate time estimates (you think things take 1 hour, they actually take 2)
- Identify avoidance patterns (*"Vikas, you've added 'read the paper' 6 times. Do you actually want this?"*)

---

## The Social Accountability Layer

Humans are fundamentally social. We perform better when others are watching. This is not vanity — it is evolutionary.

Pulse leverages this with a **social accountability layer**:

### Streak Sharing
When you complete your daily North Star, you can share a card to Instagram, swsh, or any platform. The card shows your streak, your goal, and your progress. Your network sees it. You suddenly have something to protect.

### Accountability Partners
Link with a friend or teammate. If you miss your daily North Star three days in a row, your accountability partner gets notified. Not judgment — support. But real accountability.

### Weekly Report Card
Every Sunday, Pulse generates a shareable weekly performance card:
- Total deep work hours
- Tasks completed vs planned
- North Star progress per horizon
- Biggest win of the week
- One honest Pulse insight

This is your **public scorecard**. Like Spotify Wrapped, but every week, and actually useful.

---

## Why This Is Not an Existing Product

### vs. Google Calendar
Calendar shows your schedule. It does not know your energy, your goals, or your sleep. It cannot tell you why a meeting is bad timing for you personally. It cannot nudge you.

### vs. Notion / Todoist / Things
These are task managers. You tell them what to do; they show it back to you. They are passive, reactive, and goal-blind. They have no idea what your 5-year vision is or how today's tasks connect to it.

### vs. Apple Health / Oura Ring apps
These track your biology but don't connect it to your schedule or your goals. They show you data; they don't act on it.

### vs. Headspace / Calm
Wellness apps. Reactive. You go to them when you feel like it. They don't come to you.

### vs. ChatGPT / Claude
AI assistants are reactive — you ask, they answer. They have no persistent knowledge of your goals, no behavioral history, no proactive intervention. They forget you the moment the conversation ends.

### vs. Reclaim.ai / Motion
These auto-schedule tasks in your calendar. But they are calendar-first, not biology-first. They don't know your hormone curve. They don't write consequence nudges. They don't know your 5-year vision.

**Pulse is the first product that connects all four layers simultaneously: biology + time + tasks + goals.**

---

## The Business

### Who Needs This

Every knowledge worker who has goals and limited time. That is:
- College students (first market — highest pain, most time-conscious)
- Graduate students and PhDs
- Early-career professionals (ages 22–32)
- Founders and entrepreneurs
- Anyone who has ever said "I'll do it tomorrow"

TAM: 1+ billion knowledge workers globally.

### Revenue Model

| Tier | Price | What You Get |
|---|---|---|
| Free | $0 | 1 North Star, basic scheduling, 5 tasks |
| Pro | $9.99/month | All 5 North Stars, unlimited tasks, nudges, social layer, weekly reports |
| Team | $4.99/user/month | Shared accountability, team streaks, manager visibility |

**Why it's sticky:** After 3 months of use, Pulse knows your behavioral patterns better than you do. Your task history, your carry patterns, your peak windows. Switching cost is enormous — you'd be starting from scratch.

### The Moat

Data moat: the longer you use Pulse, the more it knows you. This is a compounding advantage that no competitor can replicate without years of your personal data.

Wearable moat: as Clair Health and Eight Sleep become mainstream, Pulse becomes the software layer that makes those devices meaningful. We become the operating system that runs on top of consumer health hardware.

### The Funding Story

**Seed:** $2M. Build the iOS app, onboard 10,000 college students, prove retention.

**Series A:** $15M. Integrate real Clair and Eight Sleep APIs. Launch team product. 100,000 users.

**Series B:** $50M. Expand to enterprise wellness programs. Partner with universities. 1M users.

**The vision:** Every ambitious person on earth has a Pulse. It knows them, it pushes them, and it makes the person they want to be and the person they actually are the same person.

---

## The One-Sentence Pitch

> *"Pulse is the AI coach that reads your biology, knows your goals, and coaches you through every hour of your day — so the person you want to be and the person you actually are become the same person."*

---

*Document version: 1.0 — Resolution Hacks 2026*
*Author: Vikas Neriyanuru + Pulse Team*
