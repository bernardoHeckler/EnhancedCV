'use client'

// ── page.tsx ──────────────────────────────────────────────────────────────
// Entry point da rota /pro-profile.
// Responsabilidade ÚNICA: conectar o hook ao layout e rotear para a seção ativa.
// Toda lógica de dados: useProProfile.
// Toda UI de seção: components/sections/*.
// Suspense obrigatório por usar useSearchParams.

import { Suspense } from 'react'
import Link from 'next/link'
import { FileText, FileUp, Menu, ChevronLeft, Loader2 } from 'lucide-react'

import { useProProfile }     from './hooks/useProProfile'
import { ProfileSidebar }    from './components/ProfileSidebar'
import { ImportCVModal }     from './components/ImportCVModal'
import {
  TargetJobsSection,
  SkillsSection,
  ExperiencesSection,
  ProjectsSection,
  EducationSection,
  CertificationsSection,
  LanguagesSection,
} from './components/sections'

function ProProfileContent() {
  const p = useProProfile()

  if (p.loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center space-y-3">
          <Loader2 className="w-8 h-8 text-blue-600 animate-spin mx-auto" />
          <p className="text-gray-500 text-sm">Carregando seu perfil...</p>
        </div>
      </div>
    )
  }

  const sec = p.sectionState[p.activeSection]

  // Props comuns às seções de formulário
  const sectionProps = {
    data:       p.data,
    updateList: p.updateList,
    addItem:    p.addItem,
    removeItem: p.removeItem,
    sec,
    onSave:     () => p.saveSection(p.activeSection),
  }

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Modal de importação */}
      {p.showImport && (
        <ImportCVModal
          onClose={() => p.setShowImport(false)}
          onImport={p.handleImport}
        />
      )}

      {/* Header */}
      <header className="bg-gradient-to-r from-blue-600 to-blue-700 border-b border-blue-800 px-6 py-4 shadow-sm sticky top-0 z-30">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Link href="/dashboard" className="flex items-center gap-2 group">
            <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center group-hover:shadow-lg transition-shadow">
              <FileText className="w-5 h-5 text-blue-600" />
            </div>
            <span className="font-bold text-white text-lg">EnhancedCV</span>
            <span className="text-white mx-1 hidden sm:inline">·</span>
            <span className="text-sm text-white hidden sm:inline">Perfil Profissional</span>
          </Link>
          <div className="flex items-center gap-2">
            <button
              onClick={() => p.setShowImport(true)}
              className="flex items-center gap-1.5 px-3 py-2 text-sm rounded-lg bg-white/15 text-white hover:bg-white/25 transition-all"
            >
              <FileUp className="w-4 h-4 hidden sm:inline" />
              <span className="shrink-0">Importar CV</span>
            </button>
            <button
              onClick={() => p.setSidebarOpen(o => !o)}
              className="lg:hidden flex items-center gap-1.5 px-3 py-2 text-sm rounded-lg text-blue-100 hover:text-white hover:bg-blue-500"
            >
              <Menu className="w-5 h-5" />
            </button>
            <Link href="/dashboard"
              className="flex items-center gap-1.5 px-3 py-2 text-sm rounded-lg text-blue-100 hover:text-white hover:bg-blue-500">
              <ChevronLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Voltar</span>
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-6 flex gap-6 relative">

        {/* Overlay mobile */}
        {p.sidebarOpen && (
          <div className="fixed inset-0 bg-black/30 z-20 lg:hidden"
            onClick={() => p.setSidebarOpen(false)} />
        )}

        {/* Sidebar */}
        <ProfileSidebar
          data={p.data}
          activeSection={p.activeSection}
          sectionState={p.sectionState}
          isOpen={p.sidebarOpen}
          onClose={() => p.setSidebarOpen(false)}
          onSwitch={p.switchSection}
          onImport={() => p.setShowImport(true)}
        />

        {/* Conteúdo da seção ativa */}
        <main className="flex-1 min-w-0 space-y-4">
          {p.activeSection === 'target_jobs'    && <TargetJobsSection    {...sectionProps} />}
          {p.activeSection === 'skills'         && <SkillsSection         {...sectionProps} />}
          {p.activeSection === 'experiences'    && <ExperiencesSection    {...sectionProps} />}
          {p.activeSection === 'projects'       && <ProjectsSection       {...sectionProps} />}
          {p.activeSection === 'education'      && <EducationSection      {...sectionProps} />}
          {p.activeSection === 'certifications' && <CertificationsSection {...sectionProps} />}
          {p.activeSection === 'languages'      && <LanguagesSection      {...sectionProps} />}
        </main>
      </div>
    </div>
  )
}

export default function ProProfilePage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
      </div>
    }>
      <ProProfileContent />
    </Suspense>
  )
}
