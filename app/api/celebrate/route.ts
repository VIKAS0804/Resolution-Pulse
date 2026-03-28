import { NextRequest, NextResponse } from 'next/server'
import { generateCelebration } from '../../../lib/claude'
import type { NorthStars, Task } from '../../../lib/types'

export async function POST(req: NextRequest) {
  try {
    const { northStars, task }: { northStars: NorthStars; task: Task } = await req.json()
    const message = await generateCelebration(northStars, task)
    return NextResponse.json({ message })
  } catch (err) {
    console.error('[/api/celebrate]', err)
    return NextResponse.json({ error: 'Failed' }, { status: 500 })
  }
}
