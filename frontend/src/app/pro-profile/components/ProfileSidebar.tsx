// ── components/ProfileSidebar.tsx ─────────────────────────────────────────
// Sidebar de navegação entre seções do perfil.
// Em mobile: drawer lateral com overlay.
// Em desktop: sticky na lateral esquerda.

import { X, Sparkles, FileUp, CheckCircle2 } from 'lucide-react'
import { SECTIONS } from '../constants'
import { countItems } from '../types'
import type { ProfileData, SectionId, AllSectionStates } from '../types'

type Props = {
  data:          ProfileData
  activeSection: SectionId
  sectionState:  AllSectionStates
  isOpen:        boolean
  onClose:       () => void
  onSwitch:      (id: SectionId) => void
  onImport:      () => void
}

export function ProfileSidebar({
  data, activeSection, sectionState,
  isOpen, onClose, onSwitch, onImport,
}: Props) {
  return (
    <aside className={`
      fixed lg:static top-0 left-0 h-full lg:h-auto
      w-72 lg:w-56 xl:w-64
      bg-white lg:bg-transparent
      shadow-2xl lg:shadow-none
      border-r lg:border-none border-gray-100
      z-20
      transform transition-transform duration-300
      ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      pt-20 lg:pt-0 px-4 lg:px-0 pb-6 shrink-0
    `}>
      {/* Fechar — mobile */}
      <button
        onClick={onClose}
        className="lg:hidden absolute top-5 right-4 p-1 text-gray-400 hover:text-gray-600"
      >
        <X className="w-5 h-5" />
      </button>

      <div className="lg:sticky lg:top-24 flex flex-col gap-3">
        <p className="text-xs pt-4 font-semibold text-gray-400 uppercase tracking-wider px-3">
          Seções
        </p>

        {SECTIONS.map((s) => {
          const count    = countItems(data, s.id)
          const isActive = activeSection === s.id
          const isSaved  = sectionState[s.id].saved

          return (
            <button
              key={s.id}
              onClick={() => onSwitch(s.id)}
              className={`
                w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all group
                ${isActive
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-gray-600 hover:bg-gray-100 hover:shadow-sm'
                }
              `}
            >
              <div className={`
                flex items-center justify-center w-7 h-7 rounded-lg transition-all
                ${isActive ? 'bg-white/20' : 'bg-gray-100 group-hover:bg-blue-50'}
              `}>
                <s.icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-gray-400 group-hover:text-blue-500'}`} />
              </div>

              <span className="flex-1 font-medium">{s.label}</span>

              {isSaved && !isActive && (
                <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0" />
              )}
              {count > 0 && !isSaved && (
                <span className={`text-xs px-1.5 py-0.5 rounded-full shrink-0
                  ${isActive ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-500'}`}>
                  {count}
                </span>
              )}
            </button>
          )
        })}

        {/* Dica da IA */}
        <div className="mt-4 mx-1 p-3 bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 rounded-xl">
          <div className="flex items-center gap-1.5 mb-1">
            <Sparkles className="w-3.5 h-3.5 text-blue-600" />
            <span className="text-xs font-semibold text-blue-700">Dica da IA</span>
          </div>
          <p className="text-xs text-blue-700 leading-relaxed">
            Quanto mais completo seu perfil, melhor será o currículo gerado automaticamente.
          </p>
        </div>

        {/* Botão importar — só mobile */}
        <div className="lg:hidden mt-2">
          <button
            onClick={() => { onClose(); onImport() }}
            className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition"
          >
            <FileUp className="w-4 h-4" /> Importar currículo PDF
          </button>
        </div>
      </div>
    </aside>
  )
}
