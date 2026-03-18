// ── components/steps/StepResult.tsx ──────────────────────────────────────
// Step final do wizard: visualização, edição e exportação do CV gerado.
// Alterna entre preview renderizado e editor markdown raw.

import { RotateCcw, Download, Loader2, Eye, FileText } from 'lucide-react'
import CVPreview from '@/components/CVPreview'

type Props = {
  generatedMd:     string
  jobTitle:        string
  showPreview:     boolean
  exporting:       boolean
  showPrintTip:    boolean
  onChangeContent: (v: string) => void
  onTogglePreview: (v: boolean) => void
  onExportPDF:     () => void
  onDownloadMd:    () => void
  onRegenerate:    () => void   // volta para step "job" sem resetar campos
  onReset:         () => void   // limpa tudo e começa do zero
}

export function StepResult({
  generatedMd, jobTitle, showPreview, exporting, showPrintTip,
  onChangeContent, onTogglePreview,
  onExportPDF, onDownloadMd, onRegenerate, onReset,
}: Props) {
  return (
    <div className="space-y-5">
      {/* Dica de impressão */}
      {showPrintTip && (
        <div className="p-3.5 bg-blue-50 border border-blue-200 rounded-xl flex items-start gap-3 text-sm">
          <span className="text-blue-500 text-lg leading-none">💡</span>
          <div className="text-blue-800">
            <strong>Para remover data e URL do rodapé:</strong> no diálogo de impressão,
            clique em <strong>"Mais configurações"</strong> e desmarque{' '}
            <strong>"Cabeçalhos e rodapés"</strong>.
          </div>
        </div>
      )}

      {/* Cabeçalho + ações */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">CV gerado! 🎉</h1>
          <p className="text-gray-500 text-sm mt-1">Visualize, edite e exporte.</p>
        </div>

        {/* Grid de botões: 2 col mobile, row no desktop */}
        <div className="grid grid-cols-2 sm:flex sm:flex-row gap-2 sm:shrink-0">
          <button
            onClick={onRegenerate}
            className="btn-secondary flex items-center justify-center gap-1.5 text-sm px-3 py-2"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Gerar outro
          </button>
          <button
            onClick={onDownloadMd}
            className="btn-secondary flex items-center justify-center gap-1.5 text-sm px-3 py-2"
          >
            <Download className="w-3.5 h-3.5" /> .md
          </button>
          <button
            onClick={onExportPDF}
            disabled={exporting}
            className="btn-primary col-span-2 sm:col-span-1 flex items-center justify-center gap-1.5 text-sm px-3 py-2"
          >
            {exporting
              ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
              : <Download className="w-3.5 h-3.5" />
            }
            {exporting ? 'Gerando...' : 'PDF'}
          </button>
        </div>
      </div>

      {/* Toggle Preview / Markdown */}
      <div className="flex bg-gray-100 rounded-xl p-1 gap-1">
        <button
          onClick={() => onTogglePreview(true)}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm font-medium transition-all
            ${showPreview ? 'bg-white shadow text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}
        >
          <Eye className="w-4 h-4" /> Preview
        </button>
        <button
          onClick={() => onTogglePreview(false)}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm font-medium transition-all
            ${!showPreview ? 'bg-white shadow text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}
        >
          <FileText className="w-4 h-4" /> Editor Markdown
        </button>
      </div>

      {/* Painel de conteúdo — barra de título estilo editor */}
      <div className="card p-0 overflow-hidden">
        <div className="bg-gray-50 border-b border-gray-200 px-4 py-2 flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-red-400" />
          <div className="w-3 h-3 rounded-full bg-yellow-400" />
          <div className="w-3 h-3 rounded-full bg-green-400" />
          <span className="ml-2 text-xs text-gray-400 font-mono truncate">
            {showPreview
              ? `preview — ${jobTitle || 'CV'}.pdf`
              : `${jobTitle || 'CV'}_EnhancedCV.md`
            }
          </span>
        </div>

        {showPreview ? (
          <div className="overflow-auto max-h-[70vh]">
            <div id="cv-result-preview">
              <CVPreview content={generatedMd} />
            </div>
          </div>
        ) : (
          <textarea
            className="w-full p-4 sm:p-6 text-sm font-mono text-gray-800 leading-relaxed resize-none focus:outline-none bg-white"
            rows={30}
            value={generatedMd}
            onChange={e => onChangeContent(e.target.value)}
          />
        )}
      </div>

      {/* Rodapé de ações */}
      <div className="flex gap-3">
        <button onClick={onReset} className="btn-secondary text-sm shrink-0">
          Novo CV do zero
        </button>
        <button
          onClick={onExportPDF}
          disabled={exporting}
          className="btn-primary flex-1 flex items-center justify-center gap-2"
        >
          {exporting
            ? <Loader2 className="w-4 h-4 animate-spin" />
            : <Download className="w-4 h-4" />
          }
          {exporting ? 'Gerando PDF...' : 'Exportar como PDF'}
        </button>
      </div>
    </div>
  )
}
