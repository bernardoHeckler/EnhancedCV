'use client'

// ── hooks/useDrag.ts ──────────────────────────────────────────────────────
// Hook responsável por TODA a lógica de drag & drop via Pointer Events.
//
// ⚙️  Por que Pointer Events e não HTML5 Drag API?
// A HTML5 Drag API não funciona bem em touch (mobile) e tem comportamento
// inconsistente entre browsers. Pointer Events é uma API unificada que
// funciona para mouse, touch e stylus com o mesmo código.
//
// ⚙️  Por que useRef e não useState para o estado do drag?
// Durante o drag, atualizações de posição acontecem dezenas de vezes por
// segundo. useState causaria re-renders constantes — useRef armazena o
// valor sem re-renderizar, mantendo a performance fluida.
//
// Fluxo:
//   pointerDown → registra id + origem
//   pointerMove → cria ghost, move ghost, detecta coluna alvo
//   pointerUp   → remove ghost, chama onDrop com o status alvo

import { useRef, useEffect, useCallback, useState } from 'react'
import type { AppStatus } from '../types'

// Cria o elemento "fantasma" clonado que segue o cursor durante o drag
function createGhost(el: HTMLElement): HTMLElement {
  const ghost = el.cloneNode(true) as HTMLElement
  ghost.style.cssText = `
    position:fixed;top:-9999px;left:-9999px;
    width:${el.offsetWidth}px;opacity:0.92;pointer-events:none;z-index:9999;
    transform:rotate(1.5deg) scale(1.03);
    box-shadow:0 24px 48px rgba(0,0,0,0.16);border-radius:16px;background:white;
  `
  document.body.appendChild(ghost)
  return ghost
}

type UseDragOptions = {
  onDrop: (cardId: string, targetStatus: AppStatus) => void
}

export function useDrag({ onDrop }: UseDragOptions) {
  const ghostRef       = useRef<HTMLElement | null>(null)
  const dragIdRef      = useRef<string | null>(null)
  const dragOriginRef  = useRef<{ x: number; y: number } | null>(null)
  const isDraggingRef  = useRef(false)

  const [dragOverCol, setDragOverCol] = useState<AppStatus | null>(null)

  // Inicia o drag ao pressionar o pointer sobre um card
  const handlePointerDown = useCallback((e: React.PointerEvent, id: string) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    dragIdRef.current    = id
    dragOriginRef.current = { x: e.clientX, y: e.clientY }
    isDraggingRef.current = false
  }, [])

  useEffect(() => {
    function onPointerMove(e: PointerEvent) {
      if (!dragIdRef.current || !dragOriginRef.current) return

      const dx = Math.abs(e.clientX - dragOriginRef.current.x)
      const dy = Math.abs(e.clientY - dragOriginRef.current.y)

      // Só inicia o drag visual após 8px de movimento (evita drag acidental)
      if (!isDraggingRef.current && (dx > 8 || dy > 8)) {
        isDraggingRef.current = true
        const el = document.querySelector(`[data-card-id="${dragIdRef.current}"]`) as HTMLElement
        if (el) ghostRef.current = createGhost(el)
      }
      if (!isDraggingRef.current) return

      // Move o ghost com o cursor
      if (ghostRef.current) {
        ghostRef.current.style.top  = `${e.clientY - 30}px`
        ghostRef.current.style.left = `${e.clientX - 100}px`
      }

      // Detecta qual coluna está sob o cursor
      const under = document.elementFromPoint(e.clientX, e.clientY)
      const colId = under?.closest('[data-col-id]')?.getAttribute('data-col-id') as AppStatus | null
      setDragOverCol(colId)
    }

    function onPointerUp(e: PointerEvent) {
      const id = dragIdRef.current
      dragIdRef.current    = null
      dragOriginRef.current = null

      // Remove ghost do DOM
      if (ghostRef.current) { ghostRef.current.remove(); ghostRef.current = null }

      if (!isDraggingRef.current || !id) {
        isDraggingRef.current = false
        setDragOverCol(null)
        return
      }
      isDraggingRef.current = false

      // Identifica coluna alvo e chama o callback
      const under = document.elementFromPoint(e.clientX, e.clientY)
      const targetStatus = under?.closest('[data-col-id]')?.getAttribute('data-col-id') as AppStatus | null
      setDragOverCol(null)
      if (targetStatus) onDrop(id, targetStatus)
    }

    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup',   onPointerUp)
    return () => {
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup',   onPointerUp)
    }
  }, [onDrop])

  return { handlePointerDown, dragOverCol }
}
