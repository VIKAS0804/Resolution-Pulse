'use client'

// ─────────────────────────────────────────────
// PITCH PAGE — /pitch
// One-page visual summary of Pulse for judges.
// Open this on your phone or second screen during judging.
// ─────────────────────────────────────────────

import Link from 'next/link'

export default function PitchPage() {
  return (
    <div className="min-h-screen bg-pulse-bg px-4 py-8 max-w-lg mx-auto">
      {/* Logo */}
      <div className="text-center mb-10">
        <div className="w-16 h-16 rounded-full bg-pulse-accent pulse-glow mx-auto mb-3 flex items-center justify-center text-3xl">
          🫀
        </div>
        <h1 className="text-3xl font-bold">Pulse</h1>
        <p className="text-pulse-muted text-sm mt-1">Resolution Hacks 2026 · Harvard</p>
      </div>

      {/* One liner */}
      <div className="bg-pulse-accent/10 border border-pulse-accent/40 rounded-2xl p-6 mb-6 text-center">
        <p className="text-lg font-semibold leading-snug">
          "Your AI coach that reads your biology, knows your goals, and coaches you through every hour of your day."
        </p>
      </div>

      {/* Problem */}
      <Section emoji="😩" title="The Problem">
        <p className="text-sm text-pulse-muted leading-relaxed">
          Every productivity tool tells you <strong className="text-pulse-text">WHAT</strong> to do.
          None of them know <strong className="text-pulse-text">HOW you feel</strong> right now.
          You fight your biology instead of working with it — and you lose every night to doom scrolling.
        </p>
      </Section>

      {/* Solution */}
      <Section emoji="🫀" title="The Solution">
        <div className="space-y-3">
          {[
            { emoji: '🌅', title: 'Morning Brief', desc: 'Reads your sleep + hormones overnight, restructures your day before you wake up' },
            { emoji: '⚡', title: 'Consequence Nudges', desc: '"Vikas, open your MLOps PR NOW. Every hour you delay is your Google dream slipping."' },
            { emoji: '🔭', title: '5 North Stars', desc: 'Today → Week → Month → Year → 5-Year. Every task connects to your big vision.' },
            { emoji: '🧬', title: 'Chronobiology Engine', desc: 'Assigns deep work to your testosterone peak, creative work to your second wind' },
          ].map(f => (
            <div key={f.title} className="flex gap-3 bg-pulse-card border border-pulse-border rounded-xl p-4">
              <span className="text-xl shrink-0">{f.emoji}</span>
              <div>
                <p className="font-semibold text-sm">{f.title}</p>
                <p className="text-xs text-pulse-muted mt-0.5">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* Data sources */}
      <Section emoji="📡" title="Data Sources">
        <div className="grid grid-cols-2 gap-2">
          {[
            { name: 'Apple Health', detail: 'Sleep score, HRV, deep sleep' },
            { name: 'Clair Health', detail: 'Hormone curve, energy forecast' },
            { name: 'Google Calendar', detail: 'Fixed events (read-only)' },
            { name: 'Claude AI', detail: 'Briefs, nudges, scheduling' },
          ].map(s => (
            <div key={s.name} className="bg-pulse-card border border-pulse-border rounded-xl p-3">
              <p className="text-xs font-bold text-pulse-accentLight">{s.name}</p>
              <p className="text-xs text-pulse-muted mt-0.5">{s.detail}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* Track + judging */}
      <Section emoji="🏆" title="Why We Win">
        <div className="space-y-2">
          {[
            { label: 'Originality', detail: 'Proactive bio-aware scheduling — nobody has done this' },
            { label: 'Technical Depth', detail: 'Claude API + chronobiology model + multi-source data pipeline' },
            { label: 'UX', detail: 'Clean, dark, mobile-first, emotional 90-second demo' },
            { label: 'Real-World Impact', detail: 'Every student and knowledge worker on earth has this problem' },
          ].map(c => (
            <div key={c.label} className="flex gap-3 items-start">
              <span className="text-pulse-green font-bold text-sm shrink-0">✓</span>
              <div>
                <span className="text-sm font-semibold">{c.label}</span>
                <span className="text-xs text-pulse-muted ml-2">{c.detail}</span>
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* Team */}
      <Section emoji="👥" title="Team — Northeastern">
        <div className="grid grid-cols-2 gap-2">
          {[
            { name: 'Vikas', role: 'CS — AI/Backend Lead' },
            { name: 'Teammate 2', role: 'Data Science — Bio Model' },
            { name: 'Teammate 3', role: 'Data Eng — Pipelines' },
            { name: 'Teammate 4', role: 'IS — Frontend + Pitch' },
          ].map(m => (
            <div key={m.name} className="bg-pulse-card border border-pulse-border rounded-xl p-3">
              <p className="text-sm font-semibold">{m.name}</p>
              <p className="text-xs text-pulse-muted mt-0.5">{m.role}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* Track */}
      <div className="bg-pulse-card border border-pulse-border rounded-2xl p-5 mb-6 flex items-center justify-between">
        <div>
          <p className="text-xs text-pulse-muted uppercase tracking-wider">Track</p>
          <p className="font-bold text-lg mt-0.5">Consumer AI</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-pulse-muted uppercase tracking-wider">Prize Target</p>
          <p className="font-bold text-lg text-pulse-green mt-0.5">$1,500 🏆</p>
        </div>
      </div>

      {/* CTA */}
      <Link
        href="/dashboard"
        className="block w-full bg-pulse-accent hover:bg-violet-600 text-white font-bold py-4 rounded-2xl text-center transition-colors pulse-glow text-base"
      >
        Open Pulse Demo →
      </Link>

      <p className="text-center text-xs text-pulse-muted mt-4">Built in 9 hours at Resolution Hacks 2026</p>
    </div>
  )
}

function Section({ emoji, title, children }: { emoji: string; title: string; children: React.ReactNode }) {
  return (
    <div className="mb-6">
      <h2 className="text-xs text-pulse-muted uppercase tracking-wider mb-3 flex items-center gap-2">
        <span>{emoji}</span>{title}
      </h2>
      {children}
    </div>
  )
}
