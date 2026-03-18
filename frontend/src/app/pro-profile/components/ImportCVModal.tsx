// ── components/ImportCVModal.tsx ──────────────────────────────────────────
// Modal de importação de CV via PDF.
// Toda lógica de estado fica em useImportCV — este componente é visual.

import { X, FileUp, CheckCircle2, Upload, AlertCircle, Sparkles, Loader2, ArrowRight, RefreshCw, Briefcase } from 'lucide-react'
import { useImportCV } from '../hooks/useImportCV'
import type { ProfileData } from '../types'

type Props = {
  onClose:  () => void
  onImport: (data: Partial<ProfileData>) => void
}

export function ImportCVModal({ onClose, onImport }: Props) {
  const im = useImportCV()

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] flex flex-col">

        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-blue-50 rounded-xl flex items-center justify-center">
              <FileUp className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h2 className="font-semibold text-gray-900 text-sm">Importar currículo (PDF)</h2>
              <p className="text-xs text-gray-400">A IA extrai os dados automaticamente</p>
            </div>
          </div>
          <button onClick={onClose} className="text-gray-300 hover:text-gray-500">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto flex-1 p-5 space-y-4">

          {/* Dropzone */}
          {!im.preview && (
            <div
              onDragOver={e => { e.preventDefault(); im.setDragging(true) }}
              onDragLeave={() => im.setDragging(false)}
              onDrop={im.handleDrop}
              onClick={() => im.fileRef.current?.click()}
              className={`
                border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all
                ${im.dragging   ? 'border-blue-400 bg-blue-50'   : ''}
                ${im.file && !im.dragging ? 'border-green-400 bg-green-50' : ''}
                ${!im.file && !im.dragging ? 'border-gray-200 hover:border-blue-300 hover:bg-gray-50' : ''}
              `}
            >
              <input
                ref={im.fileRef}
                type="file"
                accept=".pdf"
                className="hidden"
                onChange={e => im.handleFileSelect(e.target.files?.[0])}
              />
              {im.file ? (
                <div className="space-y-2">
                  <CheckCircle2 className="w-10 h-10 text-green-500 mx-auto" />
                  <p className="font-medium text-gray-800 text-sm">{im.file.name}</p>
                  <p className="text-xs text-gray-400">{(im.file.size / 1024).toFixed(0)} KB</p>
                  <button
                    type="button"
                    onClick={e => { e.stopPropagation(); im.handleReset() }}
                    className="text-xs text-red-400 hover:text-red-600"
                  >
                    Remover
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  <Upload className="w-10 h-10 text-gray-300 mx-auto" />
                  <p className="text-sm font-medium text-gray-600">
                    Arraste o PDF aqui ou clique para selecionar
                  </p>
                  <p className="text-xs text-gray-400">Máximo 5MB · PDF com texto selecionável</p>
                </div>
              )}
            </div>
          )}

          {/* Erro */}
          {im.error && (
            <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />{im.error}
            </div>
          )}

          {/* Loading */}
          {im.loading && (
            <div className="flex flex-col items-center gap-3 py-6">
              <div className="relative">
                <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center">
                  <Sparkles className="w-6 h-6 text-blue-600" />
                </div>
                <div className="absolute -top-1 -right-1 w-5 h-5 bg-blue-600 rounded-full flex items-center justify-center">
                  <Loader2 className="w-3 h-3 text-white animate-spin" />
                </div>
              </div>
              <p className="text-sm text-gray-500">IA extraindo dados do currículo...</p>
              <p className="text-xs text-gray-400">Isso pode levar 15–30 segundos</p>
            </div>
          )}

          {/* Preview dos dados extraídos */}
          {im.preview && im.counts && !im.loading && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-green-500" />
                <p className="font-medium text-gray-800 text-sm">Dados extraídos com sucesso!</p>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {[
                  { label: 'Experiências', count: im.counts.exp   },
                  { label: 'Competências', count: im.counts.skill },
                  { label: 'Formações',    count: im.counts.edu   },
                  { label: 'Projetos',     count: im.counts.proj  },
                  { label: 'Certificações',count: im.counts.cert  },
                  { label: 'Idiomas',      count: im.counts.lang  },
                ].map(({ label, count }) => (
                  <div key={label} className={`rounded-xl p-2.5 text-center border ${count > 0 ? 'bg-green-50 border-green-200' : 'bg-gray-50 border-gray-100'}`}>
                    <p className={`text-lg font-bold ${count > 0 ? 'text-green-700' : 'text-gray-400'}`}>{count}</p>
                    <p className="text-xs text-gray-500">{label}</p>
                  </div>
                ))}
              </div>

              {(im.preview.experiences ?? []).length > 0 && (
                <div className="bg-gray-50 rounded-xl p-3 space-y-1">
                  <p className="text-xs font-semibold text-gray-500 mb-2">Experiências encontradas:</p>
                  {(im.preview.experiences ?? []).slice(0, 3).map((e, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs text-gray-700">
                      <Briefcase className="w-3 h-3 text-blue-400 shrink-0" />
                      <span className="font-medium">{e.job_title}</span>
                      {e.company && <span className="text-gray-400">— {e.company}</span>}
                    </div>
                  ))}
                  {(im.preview.experiences ?? []).length > 3 && (
                    <p className="text-xs text-gray-400 pl-5">+{(im.preview.experiences ?? []).length - 3} mais...</p>
                  )}
                </div>
              )}

              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl">
                <p className="text-xs text-amber-700">
                  <strong>⚠️ Revise antes de salvar.</strong> A IA pode cometer erros em datas, nomes ou detalhes.
                </p>
              </div>

              <button onClick={im.handleReset} className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-gray-600">
                <RefreshCw className="w-3 h-3" /> Usar outro arquivo
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-5 border-t border-gray-100 flex justify-between gap-3">
          <button onClick={onClose} className="btn-secondary text-sm">Cancelar</button>
          {!im.preview ? (
            <button onClick={im.handleExtract} disabled={!im.file || im.loading}
              className="btn-primary flex items-center gap-2 text-sm">
              {im.loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              {im.loading ? 'Processando...' : 'Extrair com IA'}
            </button>
          ) : (
            <button onClick={() => { onImport(im.preview!); onClose() }}
              className="btn-primary flex items-center gap-2 text-sm">
              <ArrowRight className="w-4 h-4" /> Pré-preencher perfil
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
