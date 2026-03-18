// ── components/PasswordStrengthBar.tsx ───────────────────────────────────
// Barra visual de força de senha + checklist de critérios (no signup).
// Usada em page.tsx e reset-password/page.tsx.

import { getPasswordStrength, PASSWORD_CRITERIA } from '../lib/passwordStrength'

// ── Barra de 5 segmentos ──────────────────────────────────────────────────
export function PasswordStrengthBar({ password }: { password: string }) {
  const { score, label, color } = getPasswordStrength(password)
  if (!password) return null

  return (
    <div className="mt-2 space-y-1">
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map(i => (
          <div
            key={i}
            className="h-1 flex-1 rounded-full transition-all duration-300"
            style={{ backgroundColor: i <= score ? color : '#e5e7eb' }}
          />
        ))}
      </div>
      <p className="text-xs font-medium" style={{ color }}>{label}</p>
    </div>
  )
}

// ── Checklist de critérios (só usado no signup) ───────────────────────────
export function PasswordCriteriaList({ password }: { password: string }) {
  if (!password) return null

  return (
    <div className="grid grid-cols-2 gap-1.5">
      {PASSWORD_CRITERIA.map(({ key, test, text }) => {
        const ok = test(password)
        return (
          <div key={key} className={`flex items-center gap-1.5 text-xs transition-colors ${ok ? 'text-green-600' : 'text-gray-400'}`}>
            <div className={`w-1.5 h-1.5 rounded-full ${ok ? 'bg-green-500' : 'bg-gray-300'}`} />
            {text}
          </div>
        )
      })}
    </div>
  )
}
