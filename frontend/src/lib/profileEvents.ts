'use client'
/**
 * frontend/src/lib/profileEvents.ts
 *
 * Sistema de eventos global para invalidar dados do perfil.
 * Quando qualquer componente salva dados, chama emitProfileUpdated()
 * e todos os hooks useProfile() re-buscam automaticamente — sem reload.
 *
 * COMO USAR:
 *   import { emitProfileUpdated } from '@/lib/profileEvents'
 *
 *   // Após qualquer PUT/POST que mude dados do perfil:
 *   await saveData()
 *   emitProfileUpdated()   ← dashboard e header atualizam em ~500ms
 */

export const PROFILE_UPDATED_EVENT = 'enhancedcv:profile-updated'

export function emitProfileUpdated() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(PROFILE_UPDATED_EVENT))
  }
}
