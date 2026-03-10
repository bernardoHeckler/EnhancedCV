'use client'

import { Cpu, AlertTriangle } from 'lucide-react'

type Props = {
  modelUsed?:    string   // "Gemini 2.5 Flash"
  usedFallback?: boolean  // true se o fallback foi acionado
  className?:    string
}

/**
 * Badge discreto exibido nos resultados de IA para mostrar qual modelo gerou o conteúdo.
 * Se fallback foi usado, exibe aviso amarelo.
 *
 * Uso:
 *   <ModelBadge modelUsed={result.model_used} usedFallback={result.used_fallback} />
 */
export default function ModelBadge({ modelUsed, usedFallback, className = '' }: Props) {
  if (!modelUsed) return null

  if (usedFallback) {
    return (
      <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs
                       bg-yellow-50 border border-yellow-200 text-yellow-700 ${className}`}>
        <AlertTriangle className="w-3 h-3 shrink-0" />
        {modelUsed} <span className="text-yellow-500">(fallback)</span>
      </div>
    )
  }

  return (
    <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs
                     bg-gray-50 border border-gray-200 text-gray-500 ${className}`}>
      <Cpu className="w-3 h-3 shrink-0" />
      {modelUsed}
    </div>
  )
}
