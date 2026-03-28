// ─────────────────────────────────────────────
// DEMO SEED DATA
// Run loadDemoData() in browser console before the demo
// to pre-populate the app with realistic data.
//
// IS Person: call loadDemoData() from a button in dev mode,
// or run in console: import('/data/demoSeed').then(m => m.loadDemoData())
// ─────────────────────────────────────────────

import { STORAGE_KEYS } from '../lib/types'
import type { NorthStars, Task } from '../lib/types'

export const demoNorthStars: NorthStars = {
  name: 'Vikas',
  today: 'Ship the Pulse MVP and win the hackathon',
  week: 'Complete 20 LeetCode hard problems and submit MLOps PR',
  month: 'Land a summer internship interview at Google or Amazon',
  year: 'Get a full-time offer at a top tech company',
  fiveYears: 'Be a Staff Engineer building distributed systems at scale',
}

export const demoTasks: Task[] = [
  {
    id: 'task_demo_1',
    title: 'Submit MLOps PR on ticket-forge',
    description: 'Merge PR #92 with MLflow tracking and model CI/CD pipeline',
    northStarKey: 'week',
    type: 'deep',
    priority: 'urgent',
    status: 'pending',
    estimatedMinutes: 90,
    aiEstimatedMinutes: 120,
    deadline: new Date().toISOString().split('T')[0],
    carriedCount: 1,
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 'task_demo_2',
    title: 'Solve 5 LeetCode graph problems',
    description: 'Focus on BFS/DFS and shortest path — Google loves these',
    northStarKey: 'year',
    type: 'deep',
    priority: 'high',
    status: 'pending',
    estimatedMinutes: 120,
    aiEstimatedMinutes: 150,
    deadline: new Date(Date.now() + 2 * 86400000).toISOString().split('T')[0],
    carriedCount: 0,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'task_demo_3',
    title: 'Email Amazon recruiter for SDE intern feedback',
    description: 'Follow up on Feb 25 AI Security team interview',
    northStarKey: 'year',
    type: 'admin',
    priority: 'medium',
    status: 'pending',
    estimatedMinutes: 20,
    deadline: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    carriedCount: 2,
    createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
  },
  {
    id: 'task_demo_4',
    title: 'Read CS6650 Week 12 lecture notes',
    description: 'Distributed consensus — Raft algorithm',
    northStarKey: 'month',
    type: 'learning',
    priority: 'medium',
    status: 'pending',
    estimatedMinutes: 45,
    aiEstimatedMinutes: 60,
    deadline: new Date(Date.now() + 3 * 86400000).toISOString().split('T')[0],
    carriedCount: 0,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'task_demo_5',
    title: 'Write Pulse pitch deck for Resolution Hacks',
    description: 'Cover: problem, demo, tech stack, market, team',
    northStarKey: 'today',
    type: 'creative',
    priority: 'urgent',
    status: 'completed',
    estimatedMinutes: 60,
    deadline: new Date().toISOString().split('T')[0],
    carriedCount: 0,
    createdAt: new Date().toISOString(),
    completedAt: new Date(Date.now() - 3600000).toISOString(),
  },
]

export function loadDemoData() {
  localStorage.setItem(STORAGE_KEYS.NORTH_STARS, JSON.stringify(demoNorthStars))
  localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(demoTasks))
  localStorage.removeItem(STORAGE_KEYS.MORNING_BRIEF)
  localStorage.removeItem(STORAGE_KEYS.BRIEF_DATE)
  console.log('✅ Pulse demo data loaded! Refresh the page.')
}

export function clearDemoData() {
  Object.values(STORAGE_KEYS).forEach(key => localStorage.removeItem(key))
  console.log('🗑️ Pulse data cleared. Refresh to restart onboarding.')
}
