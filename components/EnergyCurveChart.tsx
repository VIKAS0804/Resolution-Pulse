'use client'

// ─────────────────────────────────────────────
// ENERGY CURVE CHART COMPONENT
// Renders the hourly energy/hormone curve using SVG.
// No external chart library needed — pure SVG for speed.
//
// Data Scientist: enrich mockHormoneData in data/mockBioData.ts
// to make this chart more accurate.
// ─────────────────────────────────────────────

import { mockHormoneData } from '../data/mockBioData'

interface Props {
  currentHour?: number
}

export default function EnergyCurveChart({ currentHour = new Date().getHours() }: Props) {
  const data = mockHormoneData.filter(d => d.hour >= 6 && d.hour <= 23)
  const width = 600
  const height = 120
  const paddingX = 10
  const paddingY = 10

  const minHour = 6
  const maxHour = 23

  function xForHour(hour: number) {
    return paddingX + ((hour - minHour) / (maxHour - minHour)) * (width - paddingX * 2)
  }

  function yForEnergy(energy: number) {
    return height - paddingY - (energy / 100) * (height - paddingY * 2)
  }

  // Build SVG path for energy curve
  const energyPath = data.map((d, i) =>
    `${i === 0 ? 'M' : 'L'} ${xForHour(d.hour)} ${yForEnergy(d.energyLevel)}`
  ).join(' ')

  // Fill path (area under curve)
  const fillPath = energyPath +
    ` L ${xForHour(data[data.length - 1].hour)} ${height - paddingY}` +
    ` L ${xForHour(data[0].hour)} ${height - paddingY} Z`

  // Focus path
  const focusPath = data.map((d, i) =>
    `${i === 0 ? 'M' : 'L'} ${xForHour(d.hour)} ${yForEnergy(d.focus)}`
  ).join(' ')

  const currentX = xForHour(Math.min(Math.max(currentHour, minHour), maxHour))
  const currentData = data.find(d => d.hour === currentHour) ?? data[3]

  // Hour labels to show
  const hourLabels = [6, 9, 12, 15, 18, 21]

  // Energy window zones
  const zones = [
    { start: 9, end: 11, label: 'PEAK', color: 'rgba(16,185,129,0.08)' },
    { start: 13, end: 15, label: 'DIP', color: 'rgba(239,68,68,0.08)' },
    { start: 16, end: 18, label: 'CREATIVE', color: 'rgba(124,58,237,0.08)' },
  ]

  return (
    <div className="bg-pulse-card border border-pulse-border rounded-2xl p-5">
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs text-pulse-muted uppercase tracking-wider">Energy Curve — Today</p>
        <div className="flex items-center gap-3 text-xs text-pulse-muted">
          <span className="flex items-center gap-1"><span className="w-3 h-0.5 bg-pulse-green inline-block" /> Energy</span>
          <span className="flex items-center gap-1"><span className="w-3 h-0.5 bg-pulse-accentLight inline-block opacity-60" /> Focus</span>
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
              key={zone.label + 'label'}
              x={(xForHour(zone.start) + xForHour(zone.end)) / 2}
              y={paddingY + 10}
              textAnchor="middle"
              fill="rgba(100,116,139,0.7)"
              fontSize="8"
              fontWeight="600"
            >
              {zone.label}
            </text>
          ))}

          {/* Energy fill */}
          <path d={fillPath} fill="rgba(16,185,129,0.06)" />

          {/* Focus line */}
          <path d={focusPath} fill="none" stroke="rgba(167,139,250,0.4)" strokeWidth="1.5" strokeDasharray="4,3" />

          {/* Energy line */}
          <path d={energyPath} fill="none" stroke="#10b981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />

          {/* Data points */}
          {data.map(d => (
            <circle
              key={d.hour}
              cx={xForHour(d.hour)}
              cy={yForEnergy(d.energyLevel)}
              r="2"
              fill={d.energyLevel > 70 ? '#10b981' : d.energyLevel > 40 ? '#f59e0b' : '#ef4444'}
            />
          ))}

          {/* Current time line */}
          {currentHour >= minHour && currentHour <= maxHour && (
            <>
              <line
                x1={currentX} y1={paddingY}
                x2={currentX} y2={height - paddingY}
                stroke="#7c3aed" strokeWidth="1.5" strokeDasharray="3,2"
              />
              <circle cx={currentX} cy={yForEnergy(currentData.energyLevel)} r="5" fill="#7c3aed" />
              <text x={currentX + 6} y={yForEnergy(currentData.energyLevel) - 4} fill="#a78bfa" fontSize="9" fontWeight="700">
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

      {/* Legend row */}
      <div className="flex gap-3 mt-2 flex-wrap">
        {zones.map(zone => (
          <span key={zone.label} className="text-xs text-pulse-muted">
            {zone.label === 'PEAK' ? '🟢' : zone.label === 'DIP' ? '🔴' : '🟣'} {zone.label}
            <span className="ml-1">{zone.start}–{zone.end}h</span>
          </span>
        ))}
      </div>
    </div>
  )
}
