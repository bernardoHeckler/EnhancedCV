'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { X, Sparkles, Check, Loader2, AlertCircle } from 'lucide-react'

type Props = {
  onClose: () => void
  reason?: string   // mensagem de contexto (ex: "Você atingiu o limite de 3 CVs")
}

export default function UpgradeModal({ onClose, reason }: Props) {
  const [cpf, setCpf]         = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')

  async function handleCheckout() {
    if (!cpf.replace(/\D/g, '').match(/^\d{11}$/)) {
      setError('CPF inválido. Digite os 11 dígitos.')
      return
    }

    setLoading(true); setError('')
    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) throw new Error('Sessão expirada.')

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/billing/checkout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ cpf }),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.detail || 'Erro ao criar checkout.')

      // Redireciona para a página de pagamento AbacatePay
      window.location.href = data.checkout_url
    } catch (e: any) {
      setError(e.message)
      setLoading(false)
    }
  }

  const PRO_FEATURES = [
    'CVs ilimitados por mês',
    'Análises de compatibilidade ilimitadas',
    'Importação de CV via PDF (5×/mês)',
    'Sugestões de perfil ilimitadas',
    'Prioridade na fila de IA',
    'Suporte prioritário',
  ]

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center"
      onClick={onClose}>
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />

      <div
        className="relative bg-white w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl
                   shadow-2xl p-6 z-10 max-h-[92vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        {/* Handle mobile */}
        <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mb-4 sm:hidden" />

        {/* Fechar */}
        <button onClick={onClose}
          className="absolute top-4 right-4 p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg">
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="font-bold text-gray-900 text-lg">EnhancedCV Pro</h2>
            <p className="text-sm text-gray-500">R$39/mês via Pix · cancele quando quiser</p>
          </div>
        </div>

        {/* Reason */}
        {reason && (
          <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-800">
            {reason}
          </div>
        )}

        {/* Features */}
        <div className="space-y-2 mb-5">
          {PRO_FEATURES.map(f => (
            <div key={f} className="flex items-center gap-2 text-sm text-gray-700">
              <Check className="w-4 h-4 text-green-500 shrink-0" />
              {f}
            </div>
          ))}
        </div>

        <div className="border-t border-gray-100 pt-4 space-y-3">
          <p className="text-xs text-gray-500">
            O pagamento é feito via <strong>Pix</strong> pela AbacatePay.
            Precisamos do seu CPF para emitir a cobrança.
          </p>

          <div>
            <label className="text-xs font-medium text-gray-600 mb-1 block">CPF</label>
            <input
              className="input-field"
              placeholder="000.000.000-00"
              value={cpf}
              onChange={e => setCpf(e.target.value)}
              maxLength={14}
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 text-sm text-red-600">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {error}
            </div>
          )}

          <button
            onClick={handleCheckout}
            disabled={loading}
            className="btn-primary w-full flex items-center justify-center gap-2 py-3"
          >
            {loading
              ? <><Loader2 className="w-4 h-4 animate-spin" /> Gerando Pix...</>
              : <><Sparkles className="w-4 h-4" /> Assinar por R$39/mês</>
            }
          </button>

          <p className="text-xs text-center text-gray-400">
            Ao assinar, você concorda com os termos de uso.
            Cancele a qualquer momento.
          </p>
        </div>
      </div>
    </div>
  )
}
