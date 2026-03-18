// ── components/CVCard.tsx ─────────────────────────────────────────────────
// Card de um CV gerado: info da vaga, ações e preview expansível.
// Recebe callbacks do hook — não faz nada diretamente.

import {
  Briefcase, Calendar, Eye, EyeOff,
  Download, Loader2
} from 'lucide-react'
import CVPreview from '@/components/CVPreview'
import { PLATFORM_COLORS, type GeneratedCV } from '../types'

type Props = {
  cv:          GeneratedCV
  isExpanded:  boolean
  isExporting: boolean
  onToggle:    (id: string) => void
  onExportPDF: (cv: GeneratedCV) => void
  onDownloadMd:(cv: GeneratedCV) => void
}

export function CVCard({ cv, isExpanded, isExporting, onToggle, onExportPDF, onDownloadMd }: Props) {
  const platform = cv.job_postings?.platform

  return (
    <div className="card p-0 overflow-hidden">

      {/* ── Header do card ── */}
      <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">

        {/* Ícone — só desktop */}
        <div className="hidden sm:flex w-10 h-10 bg-blue-50 rounded-xl items-center justify-center shrink-0">
          <Briefcase className="w-5 h-5 text-blue-600" />
        </div>

        {/* Informações da vaga */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-semibold text-gray-900 truncate text-sm sm:text-base">
              {cv.job_postings?.title || 'Vaga sem título'}
            </h3>
            {cv.version > 1 && (
              <span className="text-xs bg-purple-50 text-purple-600 border border-purple-200 px-2 py-0.5 rounded-full shrink-0">
                v{cv.version}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 sm:gap-3 mt-1 flex-wrap">
            {cv.job_postings?.company && (
              <span className="text-gray-400 text-xs sm:text-sm truncate">
                {cv.job_postings.company}
              </span>
            )}
            <span className="flex items-center gap-1 text-xs text-gray-400 shrink-0">
              <Calendar className="w-3 h-3" />
              {new Date(cv.created_at).toLocaleDateString('pt-BR', {
                day: '2-digit', month: 'short', year: '2-digit',
              })}
            </span>
            {platform && (
              <span className={`text-xs px-2 py-0.5 rounded-full border font-medium shrink-0 ${PLATFORM_COLORS[platform] || 'bg-gray-50 text-gray-600 border-gray-200'}`}>
                {platform}
              </span>
            )}
          </div>
        </div>

        {/* ── Ações: grid 3 col mobile / flex row desktop ── */}
        <div className="grid grid-cols-3 sm:flex sm:flex-row gap-2 sm:shrink-0">
          <button
            onClick={() => onToggle(cv.id)}
            className="btn-secondary text-xs flex items-center justify-center gap-1.5 px-2 sm:px-3 py-2"
          >
            {isExpanded
              ? <><EyeOff className="w-3.5 h-3.5" /><span className="hidden sm:inline">Fechar</span></>
              : <><Eye    className="w-3.5 h-3.5" /><span>Ver</span></>
            }
          </button>

          <button
            onClick={() => onDownloadMd(cv)}
            className="btn-secondary text-xs flex items-center justify-center gap-1.5 px-2 sm:px-3 py-2"
            title="Baixar Markdown"
          >
            <Download className="w-3.5 h-3.5" />
            <span>.md</span>
          </button>

          <button
            onClick={() => onExportPDF(cv)}
            disabled={isExporting}
            className="btn-primary text-xs flex items-center justify-center gap-1.5 px-2 sm:px-3 py-2"
            title="Exportar PDF"
          >
            {isExporting
              ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
              : <Download className="w-3.5 h-3.5" />
            }
            <span>PDF</span>
          </button>
        </div>
      </div>

      {/* ── Preview expansível ── */}
      {isExpanded && (
        <div className="border-t border-gray-100">
          <div className="bg-gray-50 px-4 sm:px-5 py-2 flex items-center justify-between">
            <span className="text-xs text-gray-400 font-medium tracking-wide">PREVIEW</span>
            <button
              onClick={() => onExportPDF(cv)}
              disabled={isExporting}
              className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              {isExporting
                ? <Loader2 className="w-3 h-3 animate-spin" />
                : <Download className="w-3 h-3" />
              }
              Exportar PDF
            </button>
          </div>
          <div className="overflow-auto max-h-[70vh] border-t border-gray-100">
            <div id={`cv-preview-${cv.id}`}>
              <CVPreview content={cv.content_md} id={`cv-content-${cv.id}`} />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
