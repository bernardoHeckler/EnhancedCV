'use client'

// ── page.tsx ──────────────────────────────────────────────────────────────
// Entry point da rota /profile.
// Responsabilidade: layout + orquestração entre hook e componentes.
// Toda lógica: useProfile. Toda UI especializada: components/*.

import Link from 'next/link'
import { ChevronLeft, FileText, AlertCircle, Loader2, Save, CheckCircle2 } from 'lucide-react'
import { useProfile }      from './hooks/useProfile'
import { ProfileSkeleton } from './components/ProfileSkeleton'
import { AvatarCard }      from './components/AvatarCard'
import { LinksCard }       from './components/LinksCard'
import { JOB_TYPES, STATES_BR } from './types'

export default function ProfilePage() {
  const p = useProfile()

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Header */}
      <header className="bg-gradient-to-r from-blue-600 to-blue-700 border-b border-blue-800 px-4 sm:px-6 py-4 shadow-sm sticky top-0 z-40">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <Link href="/dashboard" className="flex items-center gap-2 group">
            <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center group-hover:shadow-lg transition-shadow shrink-0">
              <FileText className="w-5 h-5 text-blue-600" />
            </div>
            <span className="font-bold text-white text-lg hidden sm:inline">EnhancedCV</span>
            <span className="text-white mx-1 hidden sm:inline">·</span>
            <span className="text-sm text-white">Meu Perfil</span>
          </Link>
          <Link href="/dashboard"
            className="flex items-center gap-1.5 px-3 py-2 text-sm rounded-lg transition-all text-blue-100 hover:text-white hover:bg-blue-500">
            <ChevronLeft className="w-5 h-5" />
            <span className="hidden sm:inline">Voltar</span>
          </Link>
        </div>
      </header>

      {p.loading ? <ProfileSkeleton /> : (
        <main className="max-w-3xl mx-auto px-4 py-6 sm:py-8 space-y-5">

          {/* Erro */}
          {p.error && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
              <p className="text-red-700 text-sm whitespace-pre-line">{p.error}</p>
            </div>
          )}

          {/* Avatar */}
          <AvatarCard
            fullName={p.form.fullName}
            city={p.form.city}
            stateVal={p.form.stateVal}
            avatarPreview={p.avatarPreview}
            uploading={p.uploading}
            fileRef={p.fileRef}
            onFileChange={p.handleAvatarChange}
          />

          {/* Dados pessoais */}
          <div className="card space-y-4">
            <h2 className="font-semibold text-gray-800">Dados pessoais</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1 block">Nome completo</label>
                <input className="input-field" value={p.form.fullName}
                  onChange={e => p.setField('fullName', e.target.value)}
                  placeholder="Seu nome completo" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1 block">Telefone</label>
                <input className="input-field" value={p.form.phone}
                  onChange={e => p.setField('phone', e.target.value)}
                  placeholder="+55 54 99999-9999" />
              </div>
            </div>

            {/* Localização */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1 block">Cidade</label>
                <input className="input-field" value={p.form.city}
                  onChange={e => p.setField('city', e.target.value)}
                  placeholder="Ex: Passo Fundo" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1 block">Estado</label>
                <select className="input-field" value={p.form.stateVal}
                  onChange={e => p.setField('stateVal', e.target.value)}>
                  <option value="">Selecione...</option>
                  {STATES_BR.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1 block">País</label>
                <input className="input-field" value={p.form.country}
                  onChange={e => p.setField('country', e.target.value)}
                  placeholder="Brasil" />
              </div>
            </div>
          </div>

          {/* Tipo de vaga */}
          <div className="card space-y-3">
            <h2 className="font-semibold text-gray-800">Tipos de vaga buscados</h2>
            <div className="flex flex-wrap gap-2">
              {JOB_TYPES.map(t => (
                <button
                  key={t}
                  onClick={() => p.toggleJobType(t)}
                  className={`px-3 py-1.5 rounded-lg text-sm border transition-all
                    ${p.form.jobType.includes(t)
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-gray-600 border-gray-300 hover:border-blue-400'
                    }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Links profissionais */}
          <LinksCard
            form={p.form}
            onFieldChange={p.setField}
            onAddOtherLink={p.addOtherLink}
            onRemoveOtherLink={p.removeOtherLink}
            onUpdateOtherLink={p.updateOtherLink}
          />

          {/* Botão salvar */}
          <button
            onClick={p.handleSave}
            disabled={p.saving}
            className="btn-primary w-full flex items-center justify-center gap-2 py-3 text-sm sm:text-base"
          >
            {p.saving  ? <><Loader2      className="w-4 h-4 animate-spin" /> Salvando...</>
             : p.saved ? <><CheckCircle2 className="w-4 h-4" /> Salvo com sucesso!</>
             :            <><Save        className="w-4 h-4" /> Salvar alterações</>
            }
          </button>

        </main>
      )}
    </div>
  )
}
