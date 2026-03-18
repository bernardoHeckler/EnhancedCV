// ── ScoreRing ─────────────────────────────────────────────────────────────
// Componente visual puro — não tem estado próprio, apenas renderiza.
// Recebe score (0-100) e nivel (string) como props.

import { scoreColor } from '../types'

type Props = {
  score: number
  nivel: string
}

export function ScoreRing({ score, nivel }: Props) {
  const color = scoreColor(score)
  const r = 54
  const circ = 2 * Math.PI * r
  const offset = circ - (score / 100) * circ

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative w-32 h-32">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
          <circle cx="60" cy="60" r={r} fill="none" stroke="#e5e7eb" strokeWidth="10" />
          <circle
            cx="60" cy="60" r={r} fill="none"
            stroke={color} strokeWidth="10"
            strokeDasharray={circ} strokeDashoffset={offset}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 1s ease' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-bold" style={{ color }}>{score}</span>
          <span className="text-xs text-gray-400">/ 100</span>
        </div>
      </div>
      <span
        className="text-xs font-semibold px-3 py-1 rounded-full border"
        style={{ color, borderColor: color, backgroundColor: `${color}18` }}
      >
        {nivel}
      </span>
    </div>
  )
}
