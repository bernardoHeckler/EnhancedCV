// ── components/Skeletons.tsx ──────────────────────────────────────────────
// Componentes de loading placeholder (skeleton screens).
// Agrupados num único arquivo pois são pequenos e sempre usados juntos.
// Se crescerem, separe em arquivos individuais.

export function StatsSkeleton() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="card animate-pulse">
          <div className="h-8 w-14 mx-auto mb-2 rounded-lg bg-gray-200" />
          <div className="h-3 w-20 mx-auto rounded bg-gray-100" />
        </div>
      ))}
    </div>
  )
}

export function ChartsSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 animate-pulse">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="card">
          <div className="h-3 w-32 bg-gray-200 rounded mb-4" />
          <div className="space-y-2">
            {[...Array(3)].map((_, j) => (
              <div key={j} className="flex items-center gap-2">
                <div className="h-3 rounded bg-gray-200" style={{ width: `${60 + j * 15}%` }} />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

export function RecentsSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 animate-pulse">
      {[...Array(2)].map((_, i) => (
        <div key={i} className="card space-y-3">
          <div className="h-3 w-24 bg-gray-200 rounded" />
          {[...Array(3)].map((_, j) => (
            <div key={j} className="flex items-center gap-2">
              <div className="w-6 h-6 bg-gray-200 rounded-md shrink-0" />
              <div className="flex-1 space-y-1">
                <div className="h-2.5 bg-gray-200 rounded w-3/4" />
                <div className="h-2 bg-gray-100 rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}
