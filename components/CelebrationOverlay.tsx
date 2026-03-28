'use client'

// ─────────────────────────────────────────────
// CELEBRATION OVERLAY COMPONENT
// Full-screen dopamine hit when user completes a task.
// Shows task title, connects to their North Star,
// then auto-dismisses after 4 seconds.
// ─────────────────────────────────────────────

import { useEffect, useState } from 'react'

interface Props {
  taskTitle: string
  northStarText: string
  onDismiss: () => void
}

const CONFETTI_COLORS = ['#7c3aed', '#10b981', '#f59e0b', '#a78bfa', '#34d399', '#fbbf24']
const EMOJIS = ['🎉', '🔥', '💪', '⚡', '🏆', '✅', '🚀', '🎯']

export default function CelebrationOverlay({ taskTitle, northStarText, onDismiss }: Props) {
  const [visible, setVisible] = useState(true)
  const [confetti, setConfetti] = useState<{ x: number; y: number; color: string; size: number; rotation: number; emoji?: string }[]>([])

  useEffect(() => {
    // Generate confetti pieces
    const pieces = Array.from({ length: 40 }, (_, i) => ({
      x: Math.random() * 100,
      y: -10 - Math.random() * 20,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      size: 8 + Math.random() * 12,
      rotation: Math.random() * 360,
      emoji: i % 8 === 0 ? EMOJIS[Math.floor(Math.random() * EMOJIS.length)] : undefined,
    }))
    setConfetti(pieces)

    const timer = setTimeout(() => {
      setVisible(false)
      setTimeout(onDismiss, 400)
    }, 4000)

    return () => clearTimeout(timer)
  }, [onDismiss])

  if (!visible) return null

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-pulse-bg/95 backdrop-blur-sm cursor-pointer"
      onClick={() => { setVisible(false); setTimeout(onDismiss, 300) }}
      style={{ animation: 'slideUp 0.3s ease forwards' }}
    >
      {/* Confetti */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {confetti.map((piece, i) => (
          <div
            key={i}
            className="absolute"
            style={{
              left: `${piece.x}%`,
              top: `${piece.y}%`,
              animation: `confettiFall ${2 + Math.random() * 2}s ease-in forwards`,
              animationDelay: `${Math.random() * 0.5}s`,
            }}
          >
            {piece.emoji ? (
              <span style={{ fontSize: piece.size + 4 }}>{piece.emoji}</span>
            ) : (
              <div
                style={{
                  width: piece.size,
                  height: piece.size * 0.4,
                  backgroundColor: piece.color,
                  borderRadius: 2,
                  transform: `rotate(${piece.rotation}deg)`,
                  opacity: 0.9,
                }}
              />
            )}
          </div>
        ))}
      </div>

      {/* Main content */}
      <div className="text-center z-10 px-8 celebrate">
        <div className="text-7xl mb-6">🏆</div>
        <h1 className="text-3xl font-bold text-white mb-3">Task Complete!</h1>
        <p className="text-pulse-accentLight font-semibold text-lg mb-2">{taskTitle}</p>
        <p className="text-pulse-muted text-sm max-w-xs mx-auto">
          One step closer to: <span className="text-pulse-text font-medium">{northStarText}</span>
        </p>

        {/* Streak */}
        <div className="mt-8 flex items-center justify-center gap-2 bg-pulse-card border border-pulse-border rounded-2xl px-6 py-3">
          <span className="text-2xl">🔥</span>
          <span className="font-bold text-lg">Keep the momentum</span>
        </div>

        <p className="text-xs text-pulse-muted mt-6">Tap anywhere to continue</p>
      </div>

      <style jsx>{`
        @keyframes confettiFall {
          from { transform: translateY(0) rotate(0deg); opacity: 1; }
          to { transform: translateY(110vh) rotate(720deg); opacity: 0; }
        }
      `}</style>
    </div>
  )
}
