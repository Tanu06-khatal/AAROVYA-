import { FormEvent, ReactNode, useEffect, useRef, useState } from 'react'
import {
  Activity, AlertTriangle, ArrowUp, BookOpen, Check, ChevronDown, Clipboard,
  FileText, HeartPulse, Menu, MessageSquarePlus, MoreHorizontal, Paperclip, Plus, RefreshCw,
  Settings2, ShieldCheck, Sparkles, Trash2, Upload, X,
} from 'lucide-react'
import { api, Citation, Conversation, DocumentRecord, HealthStatus, Message } from './api'

const suggestions = [
  'What does a CBC test measure?',
  'What was my latest haemoglobin value?',
  'Compare my two CBC reports.',
  'What does TSH mean?',
]

function formatInline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|__[^_]+__|`[^`]+`|\*[^*]+\*)/g).map((part, index) => {
    if ((part.startsWith('**') && part.endsWith('**')) || (part.startsWith('__') && part.endsWith('__'))) {
      return <strong key={index}>{part.slice(2, -2)}</strong>
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return <code key={index}>{part.slice(1, -1)}</code>
    }
    if (part.startsWith('*') && part.endsWith('*')) {
      return <em key={index}>{part.slice(1, -1)}</em>
    }
    return part
  })
}

function isTableSeparator(line: string) {
  const cells = line.trim().replace(/^\||\|$/g, '').split('|')
  return cells.length > 0 && cells.every(cell => /^\s*:?-{3,}:?\s*$/.test(cell))
}

function formatMessage(content: string, hideSourceFooter = false): ReactNode[] {
  const lines = content.replace(/\r\n?/g, '\n').split('\n')
  const blocks: ReactNode[] = []
  let index = 0

  while (index < lines.length) {
    const line = lines[index].trim()
    if (!line) {
      index += 1
      continue
    }

    if (hideSourceFooter && /^Sources:\s*/i.test(line)) {
      break
    }

    const sourceExcerpt = /^\[(S\d+)\]\s+(.+)$/.exec(line)
    if (sourceExcerpt) {
      const excerpt: string[] = []
      index += 1
      while (index < lines.length && !/^\[S\d+\]\s+/.test(lines[index].trim()) && !/^Sources:\s*/i.test(lines[index].trim())) {
        excerpt.push(lines[index])
        index += 1
      }
      blocks.push(
        <details className="evidence-excerpt" key={`evidence-${sourceExcerpt[1]}-${index}`}>
          <summary><span className="excerpt-index">{sourceExcerpt[1]}</span>{sourceExcerpt[2]}<span className="excerpt-toggle">Show excerpt</span></summary>
          <div className="evidence-excerpt-content">{formatMessage(excerpt.join('\n'))}</div>
        </details>,
      )
      continue
    }

    if (line.startsWith('|') && index + 1 < lines.length && isTableSeparator(lines[index + 1])) {
      const rows = [line]
      index += 2
      while (index < lines.length && lines[index].trim().startsWith('|')) {
        rows.push(lines[index].trim())
        index += 1
      }
      const cells = (row: string) => row.replace(/^\||\|$/g, '').split('|').map(cell => cell.trim())
      const headers = cells(rows[0])
      blocks.push(
        <div className="formatted-table-wrap" key={`table-${index}`}>
          <table className="formatted-table">
            <thead><tr>{headers.map((header, cellIndex) => <th key={cellIndex}>{formatInline(header)}</th>)}</tr></thead>
            <tbody>{rows.slice(1).map((row, rowIndex) => (
              <tr key={rowIndex}>{cells(row).map((cell, cellIndex) => <td key={cellIndex}>{formatInline(cell)}</td>)}</tr>
            ))}</tbody>
          </table>
        </div>,
      )
      continue
    }

    const heading = /^(#{1,4})\s+(.+)$/.exec(line)
    if (heading) {
      const Tag = (`h${Math.min(heading[1].length + 2, 6)}`) as 'h3' | 'h4' | 'h5' | 'h6'
      blocks.push(<Tag key={`heading-${index}`}>{formatInline(heading[2])}</Tag>)
      index += 1
      continue
    }

    if (/^(---+|___+|\*\*\*+)$/.test(line)) {
      blocks.push(<hr key={`rule-${index}`} />)
      index += 1
      continue
    }

    if (/^[-*+]\s+/.test(line)) {
      const items: string[] = []
      while (index < lines.length && /^[-*+]\s+/.test(lines[index].trim())) {
        items.push(lines[index].trim().replace(/^[-*+]\s+/, ''))
        index += 1
      }
      blocks.push(<ul key={`list-${index}`}>{items.map((item, itemIndex) => <li key={itemIndex}>{formatInline(item)}</li>)}</ul>)
      continue
    }

    if (/^\d+[.)]\s+/.test(line)) {
      const items: string[] = []
      while (index < lines.length && /^\d+[.)]\s+/.test(lines[index].trim())) {
        items.push(lines[index].trim().replace(/^\d+[.)]\s+/, ''))
        index += 1
      }
      blocks.push(<ol key={`list-${index}`}>{items.map((item, itemIndex) => <li key={itemIndex}>{formatInline(item)}</li>)}</ol>)
      continue
    }

    const paragraph = [line]
    index += 1
    while (index < lines.length && lines[index].trim() && !/^(#{1,4}\s|[-*+]\s+|\d+[.)]\s+|\|.*\|?$|---+|___+|\*\*\*+)/.test(lines[index].trim())) {
      paragraph.push(lines[index].trim())
      index += 1
    }
    blocks.push(<p key={`paragraph-${index}`}>{paragraph.map((part, partIndex) => (
      <span key={partIndex}>{partIndex > 0 && <br />}{formatInline(part)}</span>
    ))}</p>)
  }
  return blocks
}

function formatTime(value: string) {
  return new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(new Date(value))
}

function App() {
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [activeConversation, setActiveConversation] = useState<Conversation | null>(null)
  const [documents, setDocuments] = useState<DocumentRecord[]>([])
  const [health, setHealth] = useState<HealthStatus | null>(null)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [uploadCategory, setUploadCategory] = useState<'personal' | 'knowledge'>('personal')
  const [error, setError] = useState('')
  const [view, setView] = useState<'chat' | 'documents'>('chat')
  const [mobileMenu, setMobileMenu] = useState(false)
  const [selectedDocument, setSelectedDocument] = useState<DocumentRecord | null>(null)
  const [copiedId, setCopiedId] = useState('')
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const bottomRef = useRef<HTMLDivElement>(null)

  const reloadDocuments = async () => setDocuments(await api.documents())
  const reloadConversations = async () => setConversations(await api.conversations())

  useEffect(() => {
    let alive = true
    const initialize = async () => {
      try {
        const [status, docs, chats] = await Promise.all([api.health(), api.documents(), api.conversations()])
        if (!alive) return
        setHealth(status)
        setDocuments(docs)
        setConversations(chats)
        if (chats.length) {
          const latest = await api.conversation(chats[0].id)
          if (alive) setActiveConversation(latest)
        } else {
          const created = await api.createConversation()
          if (alive) {
            setActiveConversation({ ...created, messages: [] })
            setConversations([created])
          }
        }
      } catch (cause) {
        if (alive) setError(cause instanceof Error ? cause.message : 'Could not connect to the local backend.')
      }
    }
    void initialize()
    return () => { alive = false }
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [activeConversation?.messages, loading])

  const openConversation = async (conversation: Conversation) => {
    try {
      setError('')
      setActiveConversation(await api.conversation(conversation.id))
      setView('chat')
      setMobileMenu(false)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not open that conversation.')
    }
  }

  const newConversation = async () => {
    try {
      const created = await api.createConversation()
      setActiveConversation({ ...created, messages: [] })
      await reloadConversations()
      setView('chat')
      setMobileMenu(false)
      inputRef.current?.focus()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not create a conversation.')
    }
  }

  const removeConversation = async (conversation: Conversation) => {
    if (!window.confirm(`Delete “${conversation.title}”?`)) return
    try {
      await api.deleteConversation(conversation.id)
      const remaining = await api.conversations()
      setConversations(remaining)
      if (activeConversation?.id === conversation.id) {
        if (remaining.length) await openConversation(remaining[0])
        else await newConversation()
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not delete the conversation.')
    }
  }

  const renameConversation = async (conversation: Conversation) => {
    const title = window.prompt('Rename conversation', conversation.title)
    if (!title?.trim()) return
    try {
      await api.renameConversation(conversation.id, title.trim())
      await reloadConversations()
      if (activeConversation?.id === conversation.id) {
        setActiveConversation({ ...activeConversation, title: title.trim() })
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not rename the conversation.')
    }
  }

  const sendMessage = async (text = message) => {
    const clean = text.trim()
    if (!clean || loading || !activeConversation) return
    setError('')
    setMessage('')
    setLoading(true)
    const optimistic: Message = {
      id: `pending-${Date.now()}`, role: 'user', content: clean,
      createdAt: new Date().toISOString(), citations: [],
    }
    setActiveConversation(current => current ? { ...current, messages: [...(current.messages || []), optimistic] } : current)
    try {
      await api.chat(clean, activeConversation.id)
      const updated = await api.conversation(activeConversation.id)
      setActiveConversation(updated)
      await reloadConversations()
    } catch (cause) {
      setActiveConversation(current => current ? {
        ...current,
        messages: [...(current.messages || []), {
          id: `error-${Date.now()}`, role: 'assistant', createdAt: new Date().toISOString(),
          content: cause instanceof Error ? cause.message : 'The request failed. Try again.', citations: [],
        }],
      } : current)
    } finally {
      setLoading(false)
      inputRef.current?.focus()
    }
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    void sendMessage()
  }

  const uploadFiles = async (files: FileList | null) => {
    if (!files?.length) return
    setUploading(true)
    setError('')
    try {
      for (const file of Array.from(files)) await api.upload(file, uploadCategory)
      await reloadDocuments()
      if (health) setHealth({ ...health, syntheticSamplesLoaded: health.syntheticSamplesLoaded })
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Upload failed. Check the file and try again.')
    } finally {
      setUploading(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const showDocument = async (id: string) => {
    try {
      setSelectedDocument(await api.document(id))
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not load the document.')
    }
  }

  const deleteDocument = async (document: DocumentRecord) => {
    if (!window.confirm(`Delete ${document.filename} and its retrieval index?`)) return
    try {
      await api.deleteDocument(document.id)
      await reloadDocuments()
      setSelectedDocument(null)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not delete the document.')
    }
  }

  const reprocessDocument = async (document: DocumentRecord) => {
    try {
      await api.reprocessDocument(document.id)
      await reloadDocuments()
      await showDocument(document.id)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not reprocess the document.')
    }
  }

  const copyMessage = async (item: Message) => {
    await navigator.clipboard.writeText(item.content)
    setCopiedId(item.id)
    window.setTimeout(() => setCopiedId(''), 1400)
  }

  const clearHistory = async () => {
    if (!window.confirm('Clear all locally saved conversations?')) return
    await api.clearConversations()
    setConversations([])
    const created = await api.createConversation()
    setActiveConversation({ ...created, messages: [] })
  }

  const recentDocuments = documents.slice(0, 5)
  const messages = activeConversation?.messages || []

  return (
    <div className="app-shell">
      <button className={`mobile-scrim ${mobileMenu ? 'visible' : ''}`} aria-label="Close menu" onClick={() => setMobileMenu(false)} />
      <aside className={`sidebar ${mobileMenu ? 'open' : ''}`}>
        <div className="brand-row">
          <div className="brand-mark"><HeartPulse size={20} strokeWidth={2.5} /></div>
          <div><strong>AAROVYA</strong><span>AI HEALTH COMPANION</span></div>
          <button className="icon-button mobile-close" aria-label="Close sidebar" onClick={() => setMobileMenu(false)}><X size={18} /></button>
        </div>
        <button className="new-chat" onClick={() => void newConversation()}><MessageSquarePlus size={17} /> New chat <span>⌘ K</span></button>
        <div className="side-section-label">WORKSPACE</div>
        <button className={`nav-item ${view === 'chat' ? 'selected' : ''}`} onClick={() => setView('chat')}><Activity size={17} /> AI assistant</button>
        <button className={`nav-item ${view === 'documents' ? 'selected' : ''}`} onClick={() => setView('documents')}><FileText size={17} /> Health documents <span className="count-pill">{documents.length}</span></button>
        <div className="history-heading"><span>RECENT CHATS</span><button className="icon-button small" aria-label="Clear history" title="Clear chat history" onClick={() => void clearHistory()}><Trash2 size={14} /></button></div>
        <div className="conversation-list">
          {conversations.map(item => (
            <div key={item.id} className={`conversation-row ${activeConversation?.id === item.id ? 'active' : ''}`}>
              <button className="conversation-title" onClick={() => void openConversation(item)} title={item.title}>{item.title}</button>
              <div className="conversation-actions">
                <button aria-label="Rename chat" title="Rename" onClick={() => void renameConversation(item)}><MoreHorizontal size={16} /></button>
                <button aria-label="Delete chat" title="Delete" onClick={() => void removeConversation(item)}><Trash2 size={14} /></button>
              </div>
            </div>
          ))}
        </div>
        <div className="side-section-label docs-label">YOUR LIBRARY <button className="icon-button small" onClick={() => setView('documents')} aria-label="Show all documents"><Plus size={14} /></button></div>
        <div className="mini-docs">
          {recentDocuments.map(doc => <button key={doc.id} className="mini-doc" onClick={() => void showDocument(doc.id)}><FileText size={14} /><span>{doc.filename}</span></button>)}
          {!recentDocuments.length && <div className="empty-mini">Your uploaded documents appear here.</div>}
        </div>
        <div className="sidebar-bottom">
          <div className="local-badge"><ShieldCheck size={15} /><span>Local demo workspace</span><span className="status-dot" /></div>
          <button className="profile-button" onClick={() => setView('documents')}><div className="avatar">A</div><div><strong>Demo workspace</strong><span>Synthetic records only</span></div><Settings2 size={16} /></button>
        </div>
      </aside>

      <main className="main-panel">
        <header className="topbar">
          <div className="topbar-title">
            <button className="icon-button mobile-menu" aria-label="Open menu" onClick={() => setMobileMenu(true)}><Menu size={20} /></button>
            <div><span className="eyebrow">YOUR PERSONAL HEALTH ASSISTANT</span><h1>{view === 'chat' ? 'AAROVYA AI' : 'Health documents'}</h1></div>
          </div>
          <div className="topbar-right">
            <div className={`connection-chip ${health?.geminiConnectivity === 'reachable' ? 'connected' : ''}`} title={health?.geminiError || undefined}><span className="status-dot" />{!health?.geminiConfigured ? 'Gemini not configured' : health.geminiConnectivity === 'reachable' ? 'Gemini connected' : 'Gemini unavailable'}</div>
            <button className="topbar-upload" onClick={() => fileRef.current?.click()}><Upload size={15} /> Upload report</button>
            <input ref={fileRef} type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" multiple hidden onChange={event => void uploadFiles(event.target.files)} />
          </div>
        </header>

        {error && <div className="error-banner"><AlertTriangle size={16} /><span>{error}</span><button onClick={() => setError('')} aria-label="Dismiss error"><X size={16} /></button></div>}

        {view === 'documents' ? (
          <section className="documents-page">
            <div className="documents-title-row"><div><span className="eyebrow">LOCAL DOCUMENT LIBRARY</span><h2>Your health documents</h2><p>Files are stored in this workspace and indexed for source-based answers.</p></div><button className="primary-button" onClick={() => fileRef.current?.click()}><Upload size={16} /> Upload a document</button></div>
            <div className="upload-helper"><strong>Upload destination</strong><select value={uploadCategory} onChange={event => setUploadCategory(event.target.value as 'personal' | 'knowledge')}><option value="personal">Personal health record</option><option value="knowledge">Knowledge library</option></select><span>PDF, JPG, JPEG or PNG · up to 12 MB</span></div>
            <div className="document-table">
              <div className="document-table-head"><span>DOCUMENT</span><span>CATEGORY</span><span>REPORT DATE</span><span>STATUS</span><span>ACTIONS</span></div>
              {documents.map(doc => <div className="document-table-row" key={doc.id}>
                <button className="document-name" onClick={() => void showDocument(doc.id)}><span className="file-icon"><FileText size={17} /></span><span><strong>{doc.filename}</strong><small>{doc.documentType}{doc.synthetic ? ' · Synthetic sample' : ''}</small></span></button>
                <span className={`category-tag ${doc.category}`}>{doc.category === 'personal' ? 'Personal record' : 'Knowledge base'}</span>
                <span className="muted-cell">{doc.reportDate || '—'}</span>
                <span><span className={`status-tag ${doc.status}`}>{doc.status.replace('_', ' ')}</span>{doc.uncertain && <span className="uncertain-mark" title="OCR requires review"> · review</span>}</span>
                <div className="row-actions"><button onClick={() => void showDocument(doc.id)}>View</button>{!doc.synthetic && <button title="Reprocess" onClick={() => void reprocessDocument(doc)}><RefreshCw size={15} /></button>}<button title="Delete" onClick={() => void deleteDocument(doc)}><Trash2 size={15} /></button></div>
              </div>)}
              {!documents.length && <div className="document-empty"><FileText size={26} /><strong>No documents yet</strong><span>Upload a synthetic report to try patient-specific retrieval.</span></div>}
            </div>
            <div className="knowledge-note"><BookOpen size={17} /><span><strong>Knowledge library:</strong> bundled sample content is clearly labeled as synthetic educational text, not official medical guidance.</span></div>
          </section>
        ) : (
          <>
            <section className="chat-scroll" aria-live="polite">
              {!messages.length && <div className="welcome-wrap">
                <div className="welcome-mark"><Sparkles size={22} /></div>
                <div className="welcome-kicker">A clearer view of your health information</div>
                <h2>Hello! I’m <span>AAROVYA AI</span></h2>
                <p>Ask general healthcare questions, explore synthetic sample reports, or add a document to see how evidence-based answers work.</p>
                <div className="suggestion-grid">{suggestions.map((prompt, index) => <button key={prompt} className="suggestion-card" onClick={() => void sendMessage(prompt)}><span className={`suggestion-icon tint-${index}`}><Sparkles size={16} /></span><span>{prompt}</span><ArrowUp size={15} /></button>)}</div>
                <div className="sample-hint"><ShieldCheck size={15} /> Synthetic report samples are already indexed in your local workspace.</div>
              </div>}
              <div className="message-list">
                {messages.map(item => <article key={item.id} className={`message ${item.role}`}>
                  <div className={`message-avatar ${item.role}`}>{item.role === 'assistant' ? <HeartPulse size={17} /> : 'Y'}</div>
                  <div className="message-body">
                    <div className="message-meta"><strong>{item.role === 'assistant' ? 'AAROVYA AI' : 'You'}</strong><span>{formatTime(item.createdAt)}</span>{item.route && <span className="route-pill">{item.route}</span>}{item.mode && <span className="route-pill">{item.mode === 'local' ? 'local evidence' : item.mode === 'mock' ? 'offline mock' : 'Gemini'}</span>}</div>
                    <div className="message-text">{formatMessage(item.content, item.role === 'assistant' && !!item.citations?.length)}</div>
                    {!!item.citations?.length && <div className="citation-list"><div className="citation-label"><BookOpen size={14} /> SOURCES USED</div>{item.citations.map((source: Citation) => <button className="citation-card" key={source.id} onClick={() => void showDocument(source.documentId)}><span className="citation-index">{source.id}</span><span className="citation-detail"><strong>{source.filename}</strong><small>{source.documentType} · page {source.page}{source.reportDate ? ` · ${source.reportDate}` : ''}{source.synthetic ? ' · synthetic' : ''}{source.uncertain ? ' · OCR uncertain' : ''}</small><em>{source.snippet}</em></span><ChevronDown size={14} /></button>)}</div>}
                    {item.role === 'assistant' && <div className="message-tools"><button onClick={() => void copyMessage(item)}>{copiedId === item.id ? <Check size={14} /> : <Clipboard size={14} />}{copiedId === item.id ? 'Copied' : 'Copy'}</button>{item.id === messages[messages.length - 1]?.id && <button onClick={() => { const previous = [...messages].reverse().find(messageItem => messageItem.role === 'user'); if (previous) void sendMessage(previous.content) }}><RefreshCw size={14} /> Retry</button>}</div>}
                  </div>
                </article>)}
                {loading && <div className="assistant-loading"><div className="message-avatar assistant"><HeartPulse size={17} /></div><div><strong>AAROVYA AI</strong><span className="typing"><i /><i /><i /></span><small>Checking relevant evidence…</small></div></div>}
                <div ref={bottomRef} />
              </div>
            </section>
            <section className="composer-wrap">
              <div className="composer-tools"><label><span>ADD TO</span><select value={uploadCategory} onChange={event => setUploadCategory(event.target.value as 'personal' | 'knowledge')}><option value="personal">Personal records</option><option value="knowledge">Knowledge library</option></select></label><button className="attach-button" onClick={() => fileRef.current?.click()} disabled={uploading}><Paperclip size={15} />{uploading ? 'Processing…' : 'Attach report'}</button><span className="composer-file-note">PDF / JPG / PNG</span></div>
              <form className="composer" onSubmit={handleSubmit}>
                <textarea ref={inputRef} value={message} onChange={event => setMessage(event.target.value)} onKeyDown={event => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); void sendMessage() } }} placeholder="Ask about a report or a health topic…" rows={1} maxLength={10000} />
                <button className="send-button" type="submit" disabled={!message.trim() || loading} aria-label="Send message"><ArrowUp size={18} /></button>
              </form>
              <div className="composer-caption"><span><ShieldCheck size={13} /> Evidence-aware answers, with clear source citations</span><span>{message.length}/10000</span></div>
            </section>
          </>
        )}
      </main>

      {selectedDocument && <div className="modal-backdrop" onClick={() => setSelectedDocument(null)}><section className="document-modal" onClick={event => event.stopPropagation()}>
        <header><div className="file-icon"><FileText size={19} /></div><div><strong>{selectedDocument.filename}</strong><span>{selectedDocument.documentType} · {selectedDocument.category === 'personal' ? 'Personal record' : 'Knowledge source'}</span></div><button className="icon-button" aria-label="Close document" onClick={() => setSelectedDocument(null)}><X size={18} /></button></header>
        <div className="document-modal-meta"><span><strong>Status</strong>{selectedDocument.status}</span><span><strong>Report date</strong>{selectedDocument.reportDate || 'Not found'}</span><span><strong>OCR</strong>{selectedDocument.uncertain ? 'Requires review' : 'No uncertainty flagged'}</span></div>
        {selectedDocument.synthetic && <div className="synthetic-alert"><AlertTriangle size={15} /> Synthetic example; values are fictional.</div>}
        <pre className="extracted-text">{selectedDocument.text || 'No text could be extracted. Review the original file or use Reprocess after configuring local OCR.'}</pre>
        <footer>{!selectedDocument.synthetic && <a href={api.fileUrl(selectedDocument.id)} target="_blank" rel="noreferrer">Open original file</a>}<button className="secondary-button" onClick={() => void deleteDocument(selectedDocument)}><Trash2 size={14} /> Delete document</button></footer>
      </section></div>}
      <div className="sr-only">{uploadCategory}</div>
    </div>
  )
}

export default App
