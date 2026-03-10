'use client'

import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

interface CVPreviewProps {
  content: string
  id?: string
}

export default function CVPreview({ content, id = 'cv-preview' }: CVPreviewProps) {
  return (
    <div
      id={id}
      style={{
        background: '#ffffff',
        padding: '32px 40px',
        fontFamily: "'Segoe UI', Arial, sans-serif",
        fontSize: '12px',
        color: '#111827',
        lineHeight: '1.6',
        maxWidth: '794px',
        margin: '0 auto',
        boxSizing: 'border-box',
      }}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{

          h1: ({ children }) => (
            <h1 style={{
              fontSize: '22px', fontWeight: '800', color: '#111827',
              borderBottom: '3px solid #2563eb', paddingBottom: '7px',
              marginBottom: '5px', marginTop: '0', lineHeight: '1.2',
            }}>{children}</h1>
          ),

          h2: ({ children }) => (
            <h2 style={{
              fontSize: '10px', fontWeight: '700', color: '#2563eb',
              textTransform: 'uppercase' as const, letterSpacing: '0.09em',
              borderBottom: '1.5px solid #dbeafe', paddingBottom: '3px',
              marginTop: '16px', marginBottom: '7px',
            }}>{children}</h2>
          ),

          h3: ({ children }) => (
            <h3 style={{
              fontSize: '12px', fontWeight: '600', color: '#1f2937',
              marginTop: '10px', marginBottom: '2px',
            }}>{children}</h3>
          ),

          p: ({ children }) => (
            <p style={{
              fontSize: '12px', color: '#374151', lineHeight: '1.6',
              margin: '3px 0',
              // Permite quebra somente quando não há espaço — nunca corta email/URL no meio
              overflowWrap: 'break-word',
              wordBreak: 'normal',
            }}>{children}</p>
          ),

          ul: ({ children }) => (
            <ul style={{
              paddingLeft: '15px', margin: '2px 0 6px 0', listStyleType: 'disc',
            }}>{children}</ul>
          ),

          li: ({ children }) => (
            <li style={{
              fontSize: '12px', color: '#374151', lineHeight: '1.6',
              marginBottom: '2px',
              overflowWrap: 'break-word',
              wordBreak: 'normal',
            }}>{children}</li>
          ),

          strong: ({ children }) => (
            <strong style={{ fontWeight: '600', color: '#111827' }}>{children}</strong>
          ),

          hr: () => (
            <hr style={{ border: 'none', borderTop: '1px solid #e5e7eb', margin: '10px 0' }} />
          ),

          a: ({ children, href }) => {
            const text = (Array.isArray(children) ? children.join('') : String(children ?? '')).trim()
            const GENERIC = ['linkedin', 'github', 'portfólio', 'portfolio',
                             'blog', 'instagram', 'link', 'aqui', 'clique', 'site', 'ver']
            const isGeneric = GENERIC.some(k => text.toLowerCase().includes(k))
            const display = (isGeneric && href) ? href : children
            return (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  color: '#2563eb',
                  textDecoration: 'none',
                  overflowWrap: 'break-word',
                  wordBreak: 'normal',
                }}
              >
                {display}
              </a>
            )
          },

          code: ({ children }) => (
            <code style={{
              backgroundColor: '#f3f4f6', color: '#1f2937', fontSize: '11px',
              padding: '1px 4px', borderRadius: '3px', fontFamily: 'monospace',
            }}>{children}</code>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  )
}
