// ── components/HistorySkeleton.tsx ────────────────────────────────────────
// Placeholder de loading para a lista de CVs.
// Componente visual puro — sem estado, sem props.

export function HistorySkeleton() {
  return (
    <div className="space-y-4 animate-pulse">
      {[...Array(3)].map((_, i) => (
        <div key={i} className="card p-0 overflow-hidden">
          <div className="p-4 sm:p-5 flex items-start gap-3 sm:gap-4">
            <div className="w-10 h-10 rounded-xl bg-gray-200 shrink-0 hidden sm:block" />
            <div className="flex-1 space-y-2">
              <div className="h-4 bg-gray-200 rounded w-48" />
              <div className="flex items-center gap-3">
                <div className="h-3 bg-gray-100 rounded w-24" />
                <div className="h-3 bg-gray-100 rounded w-16" />
              </div>
            </div>
            <div className="flex gap-2 shrink-0">
              <div className="h-7 w-20 bg-gray-100 rounded-lg" />
              <div className="h-7 w-14 bg-gray-100 rounded-lg" />
              <div className="h-7 w-14 bg-gray-200 rounded-lg" />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
