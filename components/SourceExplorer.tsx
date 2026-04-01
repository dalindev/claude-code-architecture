'use client'

import { useState } from 'react'
import { sourceFiles, type SourceFile } from '@/lib/sourceFiles'
import type { Lang } from '@/lib/i18n'
import CodeBlock from './CodeBlock'

interface SourceExplorerProps {
  lang: Lang
}

const labels = {
  en: {
    title: 'Source Code Explorer',
    subtitle: 'Browse the key architectural files that power Claude Code. Each file represents a core design decision.',
    all: 'All',
    viewSource: 'View source',
    files: 'files',
  },
  zh: {
    title: '源代码浏览器',
    subtitle: '浏览 Claude Code 核心架构文件。每个文件代表一个核心设计决策。',
    all: '全部',
    viewSource: '查看源码',
    files: '个文件',
  },
}

export default function SourceExplorer({ lang }: SourceExplorerProps) {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [expandedFile, setExpandedFile] = useState<string | null>(null)
  const t = labels[lang]

  const categories = Array.from(new Set(sourceFiles.map(f =>
    lang === 'zh' ? f.categoryZh : f.category
  )))

  const filteredFiles = selectedCategory
    ? sourceFiles.filter(f =>
        (lang === 'zh' ? f.categoryZh : f.category) === selectedCategory
      )
    : sourceFiles

  return (
    <section className="section" id="source-explorer" style={{ scrollMarginTop: '80px' }}>
      <div className="section-header">
        <div className="section-number" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '20px',
            height: '20px',
            borderRadius: '4px',
            background: 'var(--gradient-primary)',
            fontSize: '10px',
            color: 'white',
          }}>{'</>'}</span>
          SOURCE
        </div>
        <h2 className="section-title">{t.title}</h2>
        <p className="section-intro">{t.subtitle}</p>
      </div>

      {/* Category filters */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '8px',
        marginBottom: '32px',
      }}>
        <button
          onClick={() => setSelectedCategory(null)}
          style={{
            padding: '6px 14px',
            fontSize: '13px',
            fontWeight: 500,
            borderRadius: 'var(--radius-sm)',
            border: '1px solid',
            borderColor: !selectedCategory ? 'var(--accent-primary)' : 'var(--border-primary)',
            background: !selectedCategory ? 'var(--accent-glow)' : 'transparent',
            color: !selectedCategory ? 'var(--accent-secondary)' : 'var(--text-tertiary)',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
          }}
        >
          {t.all} ({sourceFiles.length})
        </button>
        {categories.map(cat => {
          const count = sourceFiles.filter(f =>
            (lang === 'zh' ? f.categoryZh : f.category) === cat
          ).length
          const isActive = selectedCategory === cat
          return (
            <button
              key={cat}
              onClick={() => setSelectedCategory(isActive ? null : cat)}
              style={{
                padding: '6px 14px',
                fontSize: '13px',
                fontWeight: 500,
                borderRadius: 'var(--radius-sm)',
                border: '1px solid',
                borderColor: isActive ? 'var(--accent-primary)' : 'var(--border-primary)',
                background: isActive ? 'var(--accent-glow)' : 'transparent',
                color: isActive ? 'var(--accent-secondary)' : 'var(--text-tertiary)',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
            >
              {cat} ({count})
            </button>
          )
        })}
      </div>

      {/* File cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {filteredFiles.map((file) => {
          const isExpanded = expandedFile === file.path
          const title = lang === 'zh' ? file.titleZh : file.title
          const desc = lang === 'zh' ? file.descriptionZh : file.description
          const cat = lang === 'zh' ? file.categoryZh : file.category

          return (
            <div
              key={file.path}
              style={{
                background: 'var(--bg-card)',
                border: '1px solid',
                borderColor: isExpanded ? 'var(--border-glow)' : 'var(--border-primary)',
                borderRadius: 'var(--radius-lg)',
                overflow: 'hidden',
                transition: 'all 0.3s ease',
                boxShadow: isExpanded ? 'var(--shadow-glow)' : 'none',
              }}
            >
              {/* File header */}
              <button
                onClick={() => setExpandedFile(isExpanded ? null : file.path)}
                style={{
                  width: '100%',
                  padding: '20px 24px',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  textAlign: 'left',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '16px',
                }}
              >
                {/* File icon */}
                <div style={{
                  flexShrink: 0,
                  width: '40px',
                  height: '40px',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--accent-glow)',
                  border: '1px solid var(--border-glow)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '16px',
                  color: 'var(--accent-secondary)',
                  fontFamily: "'JetBrains Mono', monospace",
                  fontWeight: 600,
                }}>
                  TS
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    marginBottom: '6px',
                    flexWrap: 'wrap',
                  }}>
                    <span style={{
                      fontSize: '15px',
                      fontWeight: 600,
                      color: 'var(--text-primary)',
                    }}>{title}</span>
                    <span style={{
                      fontSize: '11px',
                      fontWeight: 500,
                      padding: '2px 8px',
                      borderRadius: '100px',
                      background: 'var(--bg-tertiary)',
                      color: 'var(--text-tertiary)',
                      border: '1px solid var(--border-primary)',
                    }}>{cat}</span>
                  </div>
                  <div style={{
                    fontSize: '12px',
                    fontFamily: "'JetBrains Mono', monospace",
                    color: 'var(--text-tertiary)',
                    marginBottom: '8px',
                  }}>
                    {file.path}
                  </div>
                  <div style={{
                    fontSize: '13px',
                    color: 'var(--text-secondary)',
                    lineHeight: 1.6,
                  }}>
                    {desc}
                  </div>
                </div>

                {/* Expand indicator */}
                <div style={{
                  flexShrink: 0,
                  width: '28px',
                  height: '28px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--bg-tertiary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '14px',
                  color: 'var(--text-tertiary)',
                  transition: 'transform 0.2s ease',
                  transform: isExpanded ? 'rotate(180deg)' : 'rotate(0)',
                }}>
                  ▾
                </div>
              </button>

              {/* Expandable code */}
              {isExpanded && (
                <div style={{
                  padding: '0 24px 24px',
                  borderTop: '1px solid var(--border-primary)',
                }}>
                  <CodeBlock code={file.code} />
                </div>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}
