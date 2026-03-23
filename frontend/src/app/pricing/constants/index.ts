// ── constants/index.ts ────────────────────────────────────────────────────
// Dados estáticos da página /pricing.
// Separados do componente para facilitar edição de preços e features
// sem risco de quebrar lógica de UI.

import { Zap, Shield, FileText } from 'lucide-react'
import type { ComponentType } from 'react'

export const FREE_FEATURES = [
  '3 CVs gerados por mês',
  '3 análises de compatibilidade/mês',
  '1 sugestão de perfil/mês',
  'Perfil Profissional completo',
  'Kanban de candidaturas',
  'Export em PDF e Markdown',
]

export const PRO_FEATURES = [
  'CVs ilimitados por mês',
  'Análises de compatibilidade ilimitadas',
  'Sugestões de perfil ilimitadas',
  'Importação de CV via PDF (5×/mês)',
  'Prioridade na fila de IA',
  'Suporte prioritário',
  'Tudo do plano Free',
]

export const FAQ_ITEMS = [
  {
    q: 'Como funciona o pagamento?',
    a: 'Via Pix pela AbacatePay — você recebe um QR Code e paga instantaneamente. Taxa fixa de R$0,80 por transação, sem percentuais.',
  },
  {
    q: 'Posso cancelar quando quiser?',
    a: 'Sim. Sem multa, sem burocracia. Você continua Pro até o fim do período pago e depois volta ao Free automaticamente.',
  },
  {
    q: 'O que acontece quando atinjo o limite Free?',
    a: 'Você recebe uma notificação e pode fazer upgrade na hora. Seus dados e CVs já gerados ficam salvos.',
  },
  {
    q: 'Vocês guardam meu CPF?',
    a: 'O CPF é enviado apenas para a AbacatePay para emissão do Pix. Não armazenamos CPFs no nosso banco de dados.',
  },
]

export type HighlightFeature = {
  icon:  ComponentType<{ className?: string }>
  title: string
  desc:  string
}

export const HIGHLIGHT_FEATURES: HighlightFeature[] = [
  { icon: Zap,      title: 'IA de ponta',        desc: 'Gemini 2.5 Flash — o modelo mais avançado do Google' },
  { icon: Shield,   title: 'Seguro e privado',    desc: 'Seus dados nunca são compartilhados com terceiros' },
  { icon: FileText, title: 'Otimizado para BR',   desc: 'Gupy, LinkedIn, Catho e todas as plataformas nacionais' },
]
