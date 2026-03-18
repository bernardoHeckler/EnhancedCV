// ── lib/passwordStrength.ts ───────────────────────────────────────────────
// Função pura de avaliação de força de senha.
//
// ⚙️  Por que `lib/` e não inline em cada componente?
// `getPasswordStrength` estava duplicada em `page.tsx` (como `getPasswordStrength`)
// e em `reset-password/page.tsx` (como `getStrength`) — mesma lógica, dois nomes.
// Centralizar aqui garante consistência e evita divergência futura.

export type PasswordStrength = {
  score: number   // 0 = vazio, 1-5 = fraca→muito forte
  label: string
  color: string   // hex para usar em style={{ color }}
}

export function getPasswordStrength(pwd: string): PasswordStrength {
  if (!pwd) return { score: 0, label: '', color: '' }

  let score = 0
  if (pwd.length >= 8)            score++
  if (pwd.length >= 12)           score++
  if (/[A-Z]/.test(pwd))          score++
  if (/[0-9]/.test(pwd))          score++
  if (/[^A-Za-z0-9]/.test(pwd))   score++

  if (score <= 1) return { score: 1, label: 'Muito fraca',  color: '#ef4444' }
  if (score === 2) return { score: 2, label: 'Fraca',        color: '#f97316' }
  if (score === 3) return { score: 3, label: 'Média',        color: '#eab308' }
  if (score === 4) return { score: 4, label: 'Forte',        color: '#22c55e' }
  return                 { score: 5, label: 'Muito forte',  color: '#16a34a' }
}

// Critérios individuais para exibir checklist no signup
export const PASSWORD_CRITERIA = [
  { key: 'length',  test: (p: string) => p.length >= 8,           text: '8+ caracteres' },
  { key: 'upper',   test: (p: string) => /[A-Z]/.test(p),          text: 'Maiúscula'     },
  { key: 'number',  test: (p: string) => /[0-9]/.test(p),          text: 'Número'        },
  { key: 'symbol',  test: (p: string) => /[^A-Za-z0-9]/.test(p),   text: 'Símbolo (!@#...)' },
] as const
