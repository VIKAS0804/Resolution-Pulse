// =============================================================================
// FILE: app/api/carry-check/route.ts
// PURPOSE: Carry intelligence — fires when a task has been carried 3+ times.
// Returns Claude's suggestion: keep | reschedule | delete
// =============================================================================

import { NextRequest, NextResponse } from 'next/server'
import { generateCarryCheck } from '../../../lib/claude'
import type { NorthStars, Task } from '../../../lib/types'

export async function POST(req: NextRequest) {
  try {
    const { northStars, task }: { northStars: NorthStars; task: Task } = await req.json()

    if (!northStars || !task) {
      return NextResponse.json({ error: 'Missing northStars or task' }, { status: 400 })
    }

    if (task.carriedCount < 3) {
      return NextResponse.json({ error: 'Task has not been carried enough times' }, { status: 400 })
    }

    const check = await generateCarryCheck(northStars, task)
    return NextResponse.json({ check })
  } catch (err) {
    console.error('[/api/carry-check] Error:', err)
    return NextResponse.json({ error: 'Failed to generate carry check' }, { status: 500 })
  }
}
