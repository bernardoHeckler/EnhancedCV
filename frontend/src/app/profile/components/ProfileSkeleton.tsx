// ── components/ProfileSkeleton.tsx ───────────────────────────────────────
// Placeholder de loading para a página de perfil.
// Componente visual puro — sem estado, sem props.

export function ProfileSkeleton() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-5 animate-pulse">
      {/* Avatar */}
      <div className="card flex items-center gap-4">
        <div className="w-20 h-20 rounded-2xl bg-gray-200 shrink-0" />
        <div className="space-y-2 flex-1">
          <div className="h-4 bg-gray-200 rounded w-40" />
          <div className="h-3 bg-gray-100 rounded w-28" />
          <div className="h-3 bg-gray-100 rounded w-52" />
        </div>
      </div>
      {/* Dados pessoais */}
      <div className="card space-y-4">
        <div className="h-4 bg-gray-200 rounded w-32" />
        {[...Array(4)].map((_, i) => (
          <div key={i} className="space-y-1.5">
            <div className="h-3 bg-gray-100 rounded w-24" />
            <div className="h-10 bg-gray-100 rounded-xl" />
          </div>
        ))}
      </div>
      {/* Tipo de vaga */}
      <div className="card space-y-3">
        <div className="h-4 bg-gray-200 rounded w-40" />
        <div className="flex flex-wrap gap-2">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-8 w-16 bg-gray-100 rounded-lg" />
          ))}
        </div>
      </div>
    </div>
  )
}
