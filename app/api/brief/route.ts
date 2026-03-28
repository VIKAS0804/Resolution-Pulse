// =============================================================================
// FILE: app/api/brief/route.ts
// PURPOSE: Generates the morning brief via Claude.
//
// DATA SOURCE: Apple Health ONLY (AppleHealthSleepData from data/appleHealthData.ts)
// Clair Health is NOT used. Energy curve is DERIVED from sleep metrics.
// See data/appleHealthData.ts → deriveEnergyFromSleep() for the model.
// =============================================================================

import { NextRequest, NextResponse } from 'next/server'
import { generateMorningBrief } from '../../../lib/claude'
import { mockLastNightSleep } from '../../../data/appleHealthData'
import { getTodayEvents } from '../../../data/mockCalendar'
import type { NorthStars, Task } from '../../../lib/types'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { northStars, tasks }: { northStars: NorthStars; tasks: Task[] } = body

    if (!northStars?.name) {
      return NextResponse.json({ error: 'Missing northStars.name' }, { status: 400 })
    }

    // Use Apple Health sleep data (mock for hackathon — real HealthKit in production)
    const sleep = mockLastNightSleep

    // Get today's fixed calendar events
    const calendarEvents = getTodayEvents().map(e => ({
      title: e.title,
      startTime: e.startTime,
      endTime: e.endTime,
      isFixed: e.isFixed,
    }))

    const brief = await generateMorningBrief(
      northStars,
      sleep,
      tasks ?? [],
      calendarEvents
    )

    return NextResponse.json({ brief })
  } catch (err) {
    console.error('[/api/brief] Error:', err)
    return NextResponse.json({ error: 'Failed to generate brief' }, { status: 500 })
  }
}
