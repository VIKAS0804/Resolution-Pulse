# Pulse — Quick Start Guide
## Get running in 5 minutes

---

## Step 1 — Prerequisites

Make sure you have these installed:
```bash
node --version   # needs to be 18+ 
npm --version    # needs to be 9+
```

If not: download from nodejs.org

---

## Step 2 — Install Dependencies

```bash
cd ~/Desktop/Resolution_hackathon/pulse
npm install
```

This takes about 30 seconds.

---

## Step 3 — Add Your API Key

Open `.env.local` in any text editor and replace the placeholder:

```
ANTHROPIC_API_KEY=sk-ant-api03-your-real-key-here
```

Get your key from: **https://console.anthropic.com → API Keys**

---

## Step 4 — Start the App

```bash
npm run dev
```

Open your browser to: **http://localhost:3000**

---

## Step 5 — Load Demo Data

For the hackathon demo, go to: **http://localhost:3000/demo**

Click "Load Demo Data + Go to Dashboard"

This pre-loads:
- Vikas's profile with 5 North Stars
- 5 realistic tasks (MLOps PR, LeetCode, recruiter email, etc.)
- Clears the cached brief so it regenerates fresh

---

## Key URLs

| URL | What it is |
|---|---|
| `localhost:3000` | The app (auto-redirects) |
| `localhost:3000/onboarding` | First-time setup |
| `localhost:3000/dashboard` | Main interface |
| `localhost:3000/tasks` | Add a new task |
| `localhost:3000/demo` | 🎮 Demo control panel |
| `localhost:3000/pitch` | 📊 Pitch summary for judges |

---

## Common Problems

**App shows blank white screen**
→ Check browser console for errors
→ Make sure you ran `npm install`
→ Check that `.env.local` has your real API key

**"Failed to generate brief" error**
→ Your API key is wrong or missing
→ Check console.anthropic.com that your key is active

**Styles look broken / no dark background**
→ Run `npm run dev` again — Tailwind might not have compiled
→ Hard refresh the browser (Cmd+Shift+R)

**Demo data not loading**
→ Go to `localhost:3000/demo` and click "Load Demo Data" again
→ Then go to `localhost:3000/dashboard`

**Want to start fresh (reset onboarding)**
→ Go to `localhost:3000/demo` → click "Full Reset → Onboarding"

---

## Deploy to Vercel (Before Submission)

```bash
# Install Vercel CLI (one time)
npm install -g vercel

# Deploy
vercel

# Follow the prompts:
# - Link to your Vercel account
# - Project name: pulse
# - Root directory: ./
# - No overrides needed

# Add your API key in Vercel:
# vercel.com → your project → Settings → Environment Variables
# Add: ANTHROPIC_API_KEY = your key
```

Your live URL will be something like: `https://pulse-abc123.vercel.app`

Put this URL in your hackathon submission.

---

*Quick Start v1.0 — Resolution Hacks 2026*
