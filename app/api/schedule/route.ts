// ─────────────────────────────────────────────
// API ROUTE: /api/schedule
// Estimates task time via Claude AI.
// ─────────────────────────────────────────────

import { NextRequest, NextResponse } from 'next/server'
import { estimateTaskTime } from '../../../lib/claude'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { title, description, type } = body

    if (!title) {
      return NextResponse.json({ error: 'Missing title' }, { status: 400 })
    }

    const estimate = await estimateTaskTime(title, description ?? '', type ?? 'deep')
    return NextResponse.json({ estimate })
  } catch (err) {
    console.error('[/api/schedule] Error:', err)
    return NextResponse.json({ error: 'Failed to estimate time' }, { status: 500 })
  }
}
