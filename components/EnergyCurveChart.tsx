'use client'

// =============================================================================
// FILE: components/EnergyCurveChart.tsx
// PURPOSE: SVG energy curve chart — derived from Apple Health sleep data.
// DATA SOURCE: Apple Health ONLY via deriveEnergyFromSleep()
// No Clair Health. No mockHormoneData. See data/appleHealthData.ts.
// =============================================================================

import { mockLastNightSleep, deriveEnergyFromSleep, getEnergyWindowsForDay } from '../data/appleHealthData'

interface Props {
  currentHour?: number
}

export default function EnergyCurveChart({ currentHour = new Date().getHours() }: Props) {
  // Derive energy curve from Apple Health sleep data (not Clair)
  const allData = deriveEnergyFromSleep(mockLastNightSleep)
  const data = allData.filter(d => d.hour >= 6 && d.hour <= 23)
  const windows = getEnergyWindowsForDay(mockLastNightSleep)

  const width = 600
  const height = 120
  const paddingX = 10
  const paddingY = 10
  const minHour = 6
  const maxHour = 23

  function xForHour(hour: number) {
    return paddingX + ((hour - minHour) / (maxHour - minHour)) * (width - paddingX * 2)
  }

  function yForValue(value: number) {
    return height - paddingY - (value / 100) * (height - paddingY * 2)
  }

  // Energy line path
  const energyPath = data.map((d, i) =>
    `${i === 0 ? 'M' : 'L'} ${xForHour(d.hour)} ${yForValue(d.energyLevel)}`
  ).join(' ')

  // Focus line path
  const focusPath = data.map((d, i) =>
    `${i === 0 ? 'M' : 'L'} ${xForHour(d.hour)} ${yForValue(d.focusCapacity)}`
  ).join(' ')

  // Fill area under energy curve
  const fillPath = energyPath +
    ` L ${xForHour(data[data.length - 1].hour)} ${height - paddingY}` +
    ` L ${xForHour(data[0].hour)} ${height - paddingY} Z`

  const currentX = xForHour(Math.min(Math.max(currentHour, minHour), maxHour))
  const currentData = data.find(d => d.hour === currentHour) ?? data[3]

  const hourLabels = [6, 9, 12, 15, 18, 21]

  // Named zones from Apple Health energy windows
  const zones = windows
    .filter(w => w.name !== 'PROTECT FOR SLEEP' && w.name !== 'MORNING RAMP' && w.startHour >= 6)
    .map(w => ({
      start: w.startHour,
      end: Math.min(w.endHour, 23),
      label: w.name === 'PEAK FOCUS' ? 'PEAK' : w.name === 'LOW ENERGY' ? 'DIP' : w.name === 'CREATIVE WINDOW' ? 'CREATIVE' : '',
      color: w.name === 'PEAK FOCUS' ? 'rgba(16,185,129,0.08)' : w.name === 'LOW ENERGY' ? 'rgba(239,68,68,0.08)' : w.name === 'CREATIVE WINDOW' ? 'rgba(124,58,237,0.08)' : 'transparent',
    }))
    .filter(z => z.label)

  return (
    <div className="bg-pulse-card border border-pulse-border rounded-2xl p-5">
      <div className="flex items-center justify-between mb-3">
        <div>
          <p className="text-xs text-pulse-muted uppercase tracking-wider">Energy Curve — Apple Health</p>
          <p className="text-xs text-pulse-muted mt-0.5">Derived from sleep score, HRV & deep sleep %</p>
        </div>
        <div className="flex items-center gap-3 text-xs text-pulse-muted">
          <span className="flex items-center gap-1">
            <span className="w-3 h-0.5 bg-pulse-green inline-block" /> Energy
          </span>
          <span className="flex items-center gap-1">
            <span className="w-3 h-0.5 bg-pulse-accentLight opacity-60 inline-block" /> Focus
          </span>
        </div>
      </div>

      <div className="overflow-x-auto">
        <svg viewBox={`0 0 ${width} ${height + 20}`} className="w-full" style={{ minWidth: 300 }}>
          {/* Zone backgrounds */}
          {zones.map(zone => (
            <rect
              key={zone.label}
              x={xForHour(zone.start)}
              y={paddingY}
              width={xForHour(zone.end) - xForHour(zone.start)}
              height={height - paddingY * 2}
              fill={zone.color}
            />
          ))}

          {/* Zone labels */}
          {zones.map(zone => (
            <text
              key={zone.label + '_label'}
              x={(xForHour(zone.start) + xForHour(zone.end)) / 2}
              y={paddingY + 10}
              textAnchor="middle"
              fill="rgba(100,116,139,0.8)"
              fontSize="8"
              fontWeight="600"
            >
              {zone.label}
            </text>
          ))}

          {/* Energy fill */}
          <path d={fillPath} fill="rgba(16,185,129,0.06)" />

          {/* Focus line */}
          <path d={focusPath} fill="none" stroke="rgba(167,139,250,0.5)" strokeWidth="1.5" strokeDasharray="4,3" />

          {/* Energy line */}
          <path d={energyPath} fill="none" stroke="#10b981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />

          {/* Data points */}
          {data.map(d => (
            <circle
              key={d.hour}
              cx={xForHour(d.hour)}
              cy={yForValue(d.energyLevel)}
              r="2.5"
              fill={d.energyLevel > 70 ? '#10b981' : d.energyLevel > 40 ? '#f59e0b' : '#ef4444'}
            />
          ))}

          {/* Current time indicator */}
          {currentHour >= minHour && currentHour <= maxHour && (
            <>
              <line
                x1={currentX} y1={paddingY}
                x2={currentX} y2={height - paddingY}
                stroke="#7c3aed" strokeWidth="1.5" strokeDasharray="3,2"
              />
              <circle cx={currentX} cy={yForValue(currentData.energyLevel)} r="5" fill="#7c3aed" />
              <text
                x={currentX + 7}
                y={yForValue(currentData.energyLevel) - 4}
                fill="#a78bfa"
                fontSize="9"
                fontWeight="700"
              >
                NOW {currentData.energyLevel}%
              </text>
            </>
          )}

          {/* Hour labels */}
          {hourLabels.map(h => (
            <text key={h} x={xForHour(h)} y={height + 14} textAnchor="middle" fill="#64748b" fontSize="9">
              {h < 12 ? `${h}AM` : h === 12 ? '12PM' : `${h - 12}PM`}
            </text>
          ))}
        </svg>
      </div>

      {/* Zone legend */}
      <div className="flex gap-4 mt-2 flex-wrap">
        <span className="text-xs text-pulse-muted">🟢 PEAK {windows.find(w => w.name === 'PEAK FOCUS')?.startHour}–{windows.find(w => w.name === 'PEAK FOCUS')?.endHour}h</span>
        <span className="text-xs text-pulse-muted">🔴 DIP 13–15h</span>
        <span className="text-xs text-pulse-muted">🟣 CREATIVE 16–18h</span>
      </div>
    </div>
  )
}
