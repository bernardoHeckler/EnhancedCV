// ── components/DashboardHeader.tsx ───────────────────────────────────────
// Header fixo do dashboard com logo, navegação e botão de logout.
// Recebe handleLogout como prop para manter o hook fora do componente visual.

import Link from 'next/link'
import { FileText, LogOut } from 'lucide-react'
import { NAV_LINKS } from '../constants'

type Props = {
  onLogout: () => void
}

export function DashboardHeader({ onLogout }: Props) {
  return (
    <header className="bg-gradient-to-r from-blue-600 to-blue-700 border-b border-blue-800 px-4 sm:px-6 py-3 sm:py-4 shadow-sm sticky top-0 z-50">
      <div className="max-w-4xl mx-auto flex items-center justify-between gap-4">

        <Link href="/dashboard" className="flex items-center gap-2 group shrink-0">
          <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center group-hover:shadow-lg transition-shadow">
            <FileText className="w-5 h-5 text-blue-600" />
          </div>
          <span className="font-bold text-white text-lg hidden sm:inline">EnhancedCV</span>
        </Link>

        <nav className="flex items-center gap-1 sm:gap-2">
          {NAV_LINKS.map(({ href, icon: Icon, label }) => (
            <Link
              key={href}
              href={href}
              title={label}
              className="flex items-center gap-1.5 px-2 sm:px-3 py-2 text-xs sm:text-sm rounded-lg transition-all text-blue-100 hover:text-white hover:bg-blue-500"
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="hidden md:inline whitespace-nowrap">{label}</span>
            </Link>
          ))}

          <div className="w-px h-6 bg-blue-500/30 mx-1 sm:mx-2" />

          <button
            onClick={onLogout}
            title="Sair"
            className="p-2 text-blue-100 hover:text-white hover:bg-red-500/20 rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </nav>

      </div>
    </header>
  )
}
