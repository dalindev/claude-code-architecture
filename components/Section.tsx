'use client'

import { useEffect, useRef, useState } from 'react'
import CodeBlock from './CodeBlock'

interface Subsection {
  title: string
  content: string
  code?: string
  callout?: {
    title: string
    body: string
  }
  table?: {
    headers: string[]
    rows: string[][]
  }
  bullets?: string[]
}

interface SectionData {
  id: string
  title: string
  intro: string
  subsections: Subsection[]
}

interface SectionProps {
  section: SectionData
  index: number
}

function Callout({ title, body }: { title: string; body: string }) {
  // Determine style based on title keywords
  const lower = title.toLowerCase()
  const typeClass = lower.includes('insight') || lower.includes('洞察') ? 'callout-insight'
    : lower.includes('performance') || lower.includes('性能') ? 'callout-performance'
    : lower.includes('innovation') || lower.includes('创新') ? 'callout-innovation'
    : lower.includes('philosophy') || lower.includes('哲学') ? 'callout-insight'
    : 'callout-warning'

  return (
    <div className={`callout ${typeClass}`}>
      <div className="callout-label">{title}</div>
      <div className="callout-text">{body}</div>
    </div>
  )
}

function DataTable({ headers, rows }: { headers: string[]; rows: string[][] }) {
  return (
    <div className="data-table">
      <table>
        <thead>
          <tr>
            {headers.map((h, i) => (
              <th key={i}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              {row.map((cell, j) => (
                <td key={j}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function SubsectionCard({ sub }: { sub: Subsection }) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
    )
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])

  // Split content by paragraphs
  const paragraphs = sub.content.split('\n\n').filter(Boolean)

  return (
    <div
      ref={ref}
      className="subsection"
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(20px)',
        transition: 'all 0.5s ease',
      }}
    >
      <h3 className="subsection-title">{sub.title}</h3>
      <div className="subsection-content">
        {paragraphs.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>
      {sub.code && <CodeBlock code={sub.code} />}
      {sub.callout && (
        <Callout
          title={sub.callout.title}
          body={sub.callout.body}
        />
      )}
      {sub.table && (
        <DataTable headers={sub.table.headers} rows={sub.table.rows} />
      )}
      {sub.bullets && (
        <ul className="bullet-list">
          {sub.bullets.map((b, i) => (
            <li key={i}>{b}</li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default function Section({ section, index }: SectionProps) {
  return (
    <section className="section" id={section.id}>
      <div className="section-header">
        <div className="section-number">{String(index + 1).padStart(2, '0')}</div>
        <h2 className="section-title">{section.title}</h2>
        <p className="section-intro">{section.intro}</p>
      </div>
      {section.subsections.map((sub, i) => (
        <SubsectionCard key={i} sub={sub} />
      ))}
    </section>
  )
}
