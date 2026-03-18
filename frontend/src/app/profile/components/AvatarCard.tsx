// ── components/AvatarCard.tsx ─────────────────────────────────────────────
// Card de avatar com upload inline.
// O `fileRef` vem do hook — o componente apenas aciona o click.

import { User, Camera, Loader2 } from 'lucide-react'
import { getInitials } from '../types'

type Props = {
  fullName:      string
  city:          string
  stateVal:      string
  avatarPreview: string
  uploading:     boolean
  fileRef:       React.RefObject<HTMLInputElement>
  onFileChange:  (e: React.ChangeEvent<HTMLInputElement>) => void
}

export function AvatarCard({
  fullName, city, stateVal, avatarPreview, uploading, fileRef, onFileChange,
}: Props) {
  const initials = getInitials(fullName)

  return (
    <div className="card flex items-center gap-4 sm:gap-6">
      <div className="relative shrink-0">
        <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden bg-blue-100 flex items-center justify-center border-2 border-blue-200">
          {avatarPreview ? (
            <img src={avatarPreview} alt="Avatar" className="w-full h-full object-cover" />
          ) : (
            <span className="text-xl sm:text-2xl font-bold text-blue-600">
              {initials || <User className="w-7 h-7 text-blue-400" />}
            </span>
          )}
        </div>

        {/* Botão de câmera sobreposto */}
        <button
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
          className="absolute -bottom-2 -right-2 w-7 h-7 bg-blue-600 rounded-full flex items-center justify-center shadow-md hover:bg-blue-700 transition-colors disabled:opacity-60"
        >
          {uploading
            ? <Loader2 className="w-3.5 h-3.5 text-white animate-spin" />
            : <Camera className="w-3.5 h-3.5 text-white" />
          }
        </button>

        {/* Input file oculto */}
        <input
          ref={fileRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="hidden"
          onChange={onFileChange}
        />
      </div>

      <div className="min-w-0">
        <p className="font-semibold text-gray-900 truncate">{fullName || 'Seu nome'}</p>
        <p className="text-sm text-gray-500 mt-0.5 truncate">
          {city && stateVal ? `${city}, ${stateVal}` : 'Localização não definida'}
        </p>
        <p className="text-xs text-gray-400 mt-1.5 hidden sm:block">
          {uploading ? 'Fazendo upload...' : 'PNG, JPG, WEBP · Máx 2MB'}
        </p>
      </div>
    </div>
  )
}
