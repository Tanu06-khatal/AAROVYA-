const API = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'

export type Citation = {
  id: string
  documentId: string
  filename: string
  documentType: string
  page: number
  reportDate?: string | null
  category: 'personal' | 'knowledge'
  synthetic: boolean
  uncertain?: boolean
  snippet: string
}

export type Message = {
  id: string
  role: 'user' | 'assistant'
  content: string
  createdAt: string
  citations: Citation[]
  route?: string
  mode?: 'gemini' | 'local' | 'mock'
}

export type Conversation = {
  id: string
  title: string
  createdAt: string
  updatedAt: string
  messages?: Message[]
}

export type DocumentRecord = {
  id: string
  filename: string
  category: 'personal' | 'knowledge'
  documentType: string
  reportDate?: string | null
  uploadedAt: string
  status: string
  uncertain: boolean
  synthetic: boolean
  text?: string
}

export type HealthStatus = {
  status: string
  backendStatus: string
  geminiConfigured: boolean
  geminiConnectivity: 'not_checked' | 'reachable' | 'unreachable'
  geminiError?: string | null
  model: string
  embeddingProvider: string
  embeddingStatus: string
  databaseProvider: string
  databaseStatus: string
  postgresqlStatus: string
  vectorStoreProvider: string
  vectorStoreStatus: string
  tesseractAvailable: boolean
  geminiOcrConfigured: boolean
  ocrAvailable: boolean
  ocrProvider: string
  ocrFallbackProvider: string
  syntheticSamplesLoaded: number
  localOnly: boolean
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API}${path}`, init)
  if (!response.ok) {
    let detail = `Request failed (${response.status})`
    try {
      const body = await response.json()
      detail = body.detail || detail
    } catch { /* keep the HTTP fallback */ }
    throw new Error(detail)
  }
  return response.json() as Promise<T>
}

export const api = {
  health: () => request<HealthStatus>('/api/ai/health'),
  conversations: () => request<Conversation[]>('/api/ai/conversations'),
  conversation: (id: string) => request<Conversation>(`/api/ai/conversations/${id}`),
  createConversation: () => request<Conversation>('/api/ai/conversations', { method: 'POST' }),
  renameConversation: (id: string, title: string) => request<Conversation>(`/api/ai/conversations/${id}`, {
    method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title }),
  }),
  deleteConversation: (id: string) => request<{ deleted: boolean }>(`/api/ai/conversations/${id}`, { method: 'DELETE' }),
  clearConversations: () => request<{ cleared: boolean }>('/api/ai/conversations/clear', { method: 'DELETE' }),
  chat: (message: string, conversationId: string) => request<{ conversationId: string; reply: string; citations: Citation[]; route: string; mode: 'gemini' | 'local' | 'mock' }>('/api/ai/chat', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message, conversationId }),
  }),
  documents: () => request<DocumentRecord[]>('/api/ai/documents'),
  document: (id: string) => request<DocumentRecord>(`/api/ai/documents/${id}`),
  upload: (file: File, category: string) => {
    const form = new FormData()
    form.append('file', file)
    form.append('category', category)
    return request<DocumentRecord>('/api/ai/documents/upload', { method: 'POST', body: form })
  },
  deleteDocument: (id: string) => request<{ deleted: boolean }>(`/api/ai/documents/${id}`, { method: 'DELETE' }),
  reprocessDocument: (id: string) => request<DocumentRecord>(`/api/ai/documents/${id}/reprocess`, { method: 'POST' }),
  fileUrl: (id: string) => `${API}/api/ai/documents/${id}/file`,
}
