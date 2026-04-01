'use client'

import { useRef, useState } from 'react'

interface CodeBlockProps {
  code: string
  language?: string
}

// Token-based syntax highlighter that avoids regex conflicts
function highlightSyntax(code: string): string {
  const keywords = new Set([
    'const', 'let', 'var', 'function', 'return', 'if', 'else', 'for', 'while',
    'class', 'extends', 'import', 'export', 'from', 'default', 'async', 'await',
    'new', 'this', 'typeof', 'interface', 'type', 'enum', 'implements',
    'private', 'protected', 'public', 'static', 'readonly', 'abstract',
    'try', 'catch', 'throw', 'finally', 'switch', 'case', 'break',
    'true', 'false', 'null', 'undefined', 'void', 'never', 'any',
  ])

  const lines = code.split('\n')
  const result: string[] = []

  for (const line of lines) {
    // Check if line is a comment
    const trimmed = line.trimStart()
    if (trimmed.startsWith('//')) {
      result.push(escapeHtml(line).replace(/(\/\/.*)/, '<span class="cm">$1</span>'))
      continue
    }

    // Tokenize the line
    let escaped = escapeHtml(line)

    // Highlight strings (single quotes, backticks)
    escaped = escaped.replace(/('[^']*?'|`[^`]*?`)/g, '<span class="str">$1</span>')

    // Highlight numbers (standalone)
    escaped = escaped.replace(/\b(\d+\.?\d*)\b/g, '<span class="num">$1</span>')

    // Highlight keywords (word boundaries, not inside tags)
    escaped = escaped.replace(/\b(\w+)\b/g, (match) => {
      if (keywords.has(match)) {
        return `<span class="kw">${match}</span>`
      }
      return match
    })

    // Highlight type annotations (capitalized after colon)
    escaped = escaped.replace(/:\s+([A-Z]\w+)/g, ': <span class="type">$1</span>')

    // Highlight inline comments at end of line
    escaped = escaped.replace(/(\/\/.*)$/, '<span class="cm">$1</span>')

    result.push(escaped)
  }

  return result.join('\n')
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

export default function CodeBlock({ code, language = 'typescript' }: CodeBlockProps) {
  const [copied, setCopied] = useState(false)
  const codeRef = useRef<HTMLPreElement>(null)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Fallback
    }
  }

  return (
    <div className="code-block">
      <div className="code-header">
        <div className="code-dots">
          <span className="code-dot" />
          <span className="code-dot" />
          <span className="code-dot" />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span className="code-lang">{language}</span>
          <button
            onClick={handleCopy}
            style={{
              background: 'none',
              border: '1px solid var(--border-primary)',
              color: copied ? 'var(--accent-emerald)' : 'var(--text-tertiary)',
              fontSize: '11px',
              padding: '4px 10px',
              borderRadius: 'var(--radius-sm)',
              cursor: 'pointer',
              fontFamily: "'JetBrains Mono', monospace",
              transition: 'all 0.2s ease',
            }}
          >
            {copied ? '✓ Copied' : 'Copy'}
          </button>
        </div>
      </div>
      <div className="code-body">
        <pre
          ref={codeRef}
          dangerouslySetInnerHTML={{ __html: highlightSyntax(code) }}
        />
      </div>
    </div>
  )
}
