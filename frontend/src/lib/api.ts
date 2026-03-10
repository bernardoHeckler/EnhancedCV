import { supabase } from './supabase'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

async function getAuthHeader(): Promise<Record<string, string>> {
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) throw new Error('Sessão expirada. Faça login novamente.')
  return {
    'Authorization': `Bearer ${session.access_token}`,
  }
}

export async function uploadCV(file: File) {
  const headers = await getAuthHeader()
  const form = new FormData()
  form.append('file', file)

  const res = await fetch(`${API_URL}/cv/upload`, {
    method: 'POST',
    headers,
    body: form,
  })

  const data = await res.json()
  if (!res.ok) throw new Error(data.detail || 'Erro ao enviar CV.')
  return data
}

export async function listCVs() {
  const headers = await getAuthHeader()
  const res = await fetch(`${API_URL}/cv/list`, { headers })
  const data = await res.json()
  if (!res.ok) throw new Error(data.detail || 'Erro ao listar CVs.')
  return data
}

export async function generateCV(
  cvId: string,
  payload: {
    job_description: string
    job_title?: string
    company?: string
    platform?: string
  }
) {
  const headers = await getAuthHeader()
  const res = await fetch(`${API_URL}/cv/${cvId}/generate`, {
    method: 'POST',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })

  const data = await res.json()
  if (!res.ok) throw new Error(data.detail || 'Erro ao gerar CV.')
  return data
}

export async function listGeneratedCVs() {
  const headers = await getAuthHeader()
  const res = await fetch(`${API_URL}/cv/generated`, { headers })
  const data = await res.json()
  if (!res.ok) throw new Error(data.detail || 'Erro ao listar CVs gerados.')
  return data
}
