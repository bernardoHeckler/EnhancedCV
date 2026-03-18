// ── components/steps/StepUpload.tsx ──────────────────────────────────────
// Step 2 do wizard: upload de PDF ou seleção de CV já enviado.

import { Upload, FileText, Loader2, ChevronLeft, ChevronRight } from 'lucide-react'
import type { CVFile } from '../../types'

type Props = {
  dropzone:      ReturnType<typeof import('react-dropzone').useDropzone>
  uploading:     boolean
  savedCVs:      CVFile[]
  loadingCVs:    boolean
  onSelectSaved: (cv: CVFile) => void
  onBack:        () => void
}

export function StepUpload({ dropzone, uploading, savedCVs, loadingCVs, onSelectSaved, onBack }: Props) {
  const { getRootProps, getInputProps, isDragActive } = dropzone

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Selecione seu CV base</h1>
        <p className="text-gray-500 text-sm mt-1">Envie seu currículo em PDF.</p>
      </div>

      {/* Dropzone */}
      <div
        {...getRootProps()}
        className={`
          border-2 border-dashed rounded-xl p-8 sm:p-10 text-center cursor-pointer transition-all
          ${isDragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50 bg-white'}
          ${uploading ? 'opacity-60 cursor-not-allowed' : ''}
        `}
      >
        <input {...getInputProps()} />

        {uploading ? (
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="w-10 h-10 text-blue-500 animate-spin" />
            <p className="text-gray-600 font-medium">Processando PDF...</p>
          </div>
        ) : isDragActive ? (
          <div className="flex flex-col items-center gap-3">
            <Upload className="w-10 h-10 text-blue-500" />
            <p className="text-blue-600 font-medium">Solte aqui!</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3">
            <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center">
              <FileText className="w-7 h-7 text-blue-500" />
            </div>
            <div>
              <p className="text-gray-700 font-medium">
                Arraste ou <span className="text-blue-600">clique para selecionar</span>
              </p>
              <p className="text-gray-400 text-sm mt-1">Apenas PDF · Máximo 5MB</p>
            </div>
          </div>
        )}
      </div>

      {/* CVs enviados anteriormente */}
      {!loadingCVs && savedCVs.length > 0 && (
        <div>
          <p className="text-sm font-medium text-gray-700 mb-3">Ou use um enviado anteriormente:</p>
          <div className="space-y-2">
            {savedCVs.map((cv) => (
              <button
                key={cv.id}
                onClick={() => onSelectSaved(cv)}
                className="w-full flex items-center gap-3 p-3 bg-white border border-gray-200 rounded-xl hover:border-blue-400 hover:bg-blue-50 transition-all text-left"
              >
                <FileText className="w-5 h-5 text-blue-500 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800 truncate">{cv.file_name}</p>
                  <p className="text-xs text-gray-400">{new Date(cv.created_at).toLocaleDateString('pt-BR')}</p>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
              </button>
            ))}
          </div>
        </div>
      )}

      <button onClick={onBack} className="btn-secondary flex items-center gap-2">
        <ChevronLeft className="w-4 h-4" /> Voltar
      </button>
    </div>
  )
}
