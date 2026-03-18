'use client'

// ── page.tsx ──────────────────────────────────────────────────────────────
// Entry point da rota /generate.
// Responsabilidade ÚNICA: conectar o hook central aos steps certos.
//
// Toda a lógica vive em useGenerateCV.
// Toda a UI de cada step vive em components/steps/*.
// Este arquivo é apenas o "roteador" entre eles.

import Link from 'next/link'
import { FileText, History, AlertCircle } from 'lucide-react'

import { useGenerateCV }     from './hooks/useGenerateCV'
import { ProgressBar }       from './components/ProgressBar'
import { StepSource }        from './components/steps/StepSource'
import { StepUpload }        from './components/steps/StepUpload'
import { StepJob }           from './components/steps/StepJob'
import { StepGenerating }    from './components/steps/StepGenerating'
import { StepResult }        from './components/steps/StepResult'

export default function GeneratePage() {
  const g = useGenerateCV()

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Header */}
      <header className="bg-gradient-to-r from-blue-600 to-blue-700 border-b border-blue-800 px-4 sm:px-6 py-4 shadow-sm">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <Link href="/dashboard" className="flex items-center gap-2 group">
            <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center group-hover:shadow-lg transition-shadow">
              <FileText className="w-5 h-5 text-blue-600" />
            </div>
            <span className="font-bold text-white text-lg hidden sm:inline">EnhancedCV</span>
          </Link>
          <nav>
            <Link href="/history"
              className="flex items-center gap-1.5 px-3 py-2 text-sm rounded-lg transition-all text-blue-100 hover:text-white hover:bg-blue-500">
              <History className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">Histórico</span>
            </Link>
          </nav>
        </div>
      </header>

      {/* Progress bar */}
      <ProgressBar step={g.step} />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 animate-fade-in">

        {/* Erro global */}
        {g.error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-500 mt-0.5 shrink-0" />
            <p className="text-red-700 text-sm">{g.error}</p>
          </div>
        )}

        {/* ── Step: Fonte ── */}
        {g.step === 'source' && (
          <StepSource
            source={g.source}
            hasProfile={g.hasProfile}
            loadingProfile={g.loadingProfile}
            onSelectSource={g.setSource}
            onContinue={() => g.source === 'profile' ? g.setStep('job') : g.setStep('upload')}
            onGoToProfile={() => g.router.push('/pro-profile')}
          />
        )}

        {/* ── Step: Upload PDF ── */}
        {g.step === 'upload' && (
          <StepUpload
            dropzone={g.dropzone}
            uploading={g.uploading}
            savedCVs={g.savedCVs}
            loadingCVs={g.loadingCVs}
            onSelectSaved={(cv) => { g.setSelectedCV(cv); g.setStep('job') }}
            onBack={() => g.setStep('source')}
          />
        )}

        {/* ── Step: Vaga ── */}
        {g.step === 'job' && (
          <StepJob
            source={g.source}
            selectedCV={g.selectedCV}
            jobDescription={g.jobDescription}
            jobTitle={g.jobTitle}
            company={g.company}
            platform={g.platform}
            onJobDescription={g.setJobDescription}
            onJobTitle={g.setJobTitle}
            onCompany={g.setCompany}
            onPlatform={g.setPlatform}
            onGenerate={g.handleGenerate}
            onBack={() => g.source === 'profile' ? g.setStep('source') : g.setStep('upload')}
          />
        )}

        {/* ── Step: Gerando ── */}
        {g.step === 'generating' && (
          <StepGenerating source={g.source} />
        )}

        {/* ── Step: Resultado ── */}
        {g.step === 'result' && (
          <StepResult
            generatedMd={g.generatedMd}
            jobTitle={g.jobTitle}
            showPreview={g.showPreview}
            exporting={g.exporting}
            showPrintTip={g.showPrintTip}
            onChangeContent={g.setGeneratedMd}
            onTogglePreview={g.setShowPreview}
            onExportPDF={g.handleExportPDF}
            onDownloadMd={g.handleDownloadMd}
            onRegenerate={() => g.setStep('job')}
            onReset={g.handleReset}
          />
        )}

      </main>
    </div>
  )
}
