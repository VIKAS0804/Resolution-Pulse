// ─────────────────────────────────────────────
// MOCK CALENDAR DATA
// Simulates Google Calendar / Apple Calendar events.
// Data Engineer: replace with real Google Calendar API calls.
// API: https://developers.google.com/calendar/api/v3/reference/events/list
// ─────────────────────────────────────────────

export interface CalendarEvent {
  id: string
  title: string
  startTime: string      // "HH:MM" 24h
  endTime: string        // "HH:MM" 24h
  type: 'meeting' | 'class' | 'personal' | 'blocked'
  isFixed: boolean       // true = Pulse CANNOT move this (involves other people)
  attendees?: number     // how many people in this meeting
  location?: string
}

export const mockCalendarEvents: CalendarEvent[] = [
  {
    id: 'cal_1',
    title: 'CS6650 Lecture',
    startTime: '11:00',
    endTime: '12:15',
    type: 'class',
    isFixed: true,
    location: 'Zoom',
  },
  {
    id: 'cal_2',
    title: 'TA Office Hours — CS4530',
    startTime: '14:00',
    endTime: '15:00',
    type: 'meeting',
    isFixed: true,
    attendees: 5,
    location: 'Sever Hall 213',
  },
  {
    id: 'cal_3',
    title: 'Sprint Review — Group 406',
    startTime: '15:30',
    endTime: '16:00',
    type: 'meeting',
    isFixed: true,
    attendees: 4,
  },
]

// Returns events sorted by start time
export function getTodayEvents(): CalendarEvent[] {
  return mockCalendarEvents.sort((a, b) => a.startTime.localeCompare(b.startTime))
}

// Returns free windows between events (where Pulse can schedule tasks)
export function getFreeWindows(): { start: string; end: string; durationMins: number }[] {
  const events = getTodayEvents()
  const windows = []

  // Before first event
  if (events.length > 0) {
    const firstStart = parseInt(events[0].startTime.split(':')[0])
    if (firstStart > 9) {
      windows.push({ start: '09:00', end: events[0].startTime, durationMins: (firstStart - 9) * 60 })
    }
  }

  // Between events
  for (let i = 0; i < events.length - 1; i++) {
    const endH = parseInt(events[i].endTime.split(':')[0])
    const endM = parseInt(events[i].endTime.split(':')[1])
    const startH = parseInt(events[i + 1].startTime.split(':')[0])
    const startM = parseInt(events[i + 1].startTime.split(':')[1])
    const duration = (startH * 60 + startM) - (endH * 60 + endM)
    if (duration >= 30) {
      windows.push({ start: events[i].endTime, end: events[i + 1].startTime, durationMins: duration })
    }
  }

  // After last event until 9 PM
  if (events.length > 0) {
    const lastEnd = events[events.length - 1].endTime
    const lastEndH = parseInt(lastEnd.split(':')[0])
    if (lastEndH < 21) {
      windows.push({ start: lastEnd, end: '21:00', durationMins: (21 - lastEndH) * 60 })
    }
  }

  return windows
}
