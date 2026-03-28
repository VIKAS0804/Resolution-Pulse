// =============================================================================
// FILE: app/api/nudge/route.ts
// PURPOSE: Generates a consequence nudge for a specific task.
//
// DATA SOURCE: Apple Health ONLY.
// Current energy level is derived from sleep data — NOT from Clair.
// =============================================================================

import { NextRequest, NextResponse } from 'next/server'
import { generateNudge } from '../../../lib/claude'
import { mockLastNightSleep, getCurrentEnergyData } from '../../../data/appleHealthData'
import type { NorthStars, Task } from '../../../lib/types'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { northStars, task }: { northStars: NorthStars; task: Task } = body

    if (!northStars || !task) {
      return NextResponse.json({ error: 'Missing northStars or task' }, { status: 400 })
    }

    // Derive current energy from Apple Health sleep data
    const energyNow = getCurrentEnergyData(mockLastNightSleep)

    const nudge = await generateNudge(
      northStars,
      task,
      new Date().getHours(),
      energyNow.energyLevel
    )

    return NextResponse.json({ nudge })
  } catch (err) {
    console.error('[/api/nudge] Error:', err)
    return NextResponse.json({ error: 'Failed to generate nudge' }, { status: 500 })
  }
}
