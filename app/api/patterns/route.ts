// =============================================================================
// FILE: app/api/patterns/route.ts
// PURPOSE: Analyzes task history for behavioral patterns.
// Called from the weekly report tab.
// Requires at least 5 completed tasks to return meaningful insights.
// =============================================================================

import { NextRequest, NextResponse } from 'next/server'
import { analyzeBehavioralPatterns, generateWeeklySummary } from '../../../lib/claude'
import type { NorthStars, Task } from '../../../lib/types'

export async function POST(req: NextRequest) {
  try {
    const { northStars, tasks }: { northStars: NorthStars; tasks: Task[] } = await req.json()

    if (!northStars || !tasks) {
      return NextResponse.json({ error: 'Missing northStars or tasks' }, { status: 400 })
    }

    const insights = await analyzeBehavioralPatterns(northStars, tasks)
    const summary = await generateWeeklySummary(northStars, tasks, insights)

    return NextResponse.json({ insights, summary })
  } catch (err) {
    console.error('[/api/patterns] Error:', err)
    return NextResponse.json({ error: 'Failed to analyze patterns' }, { status: 500 })
  }
}
