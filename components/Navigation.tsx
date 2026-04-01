'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import type { Lang } from '@/lib/i18n'

interface NavProps {
  lang: Lang
  nav: {
    title: string
    lang: string
    sections: string[]
  }
  sections: { id: string; title: string }[]
}

export default function Navigation({ lang, nav, sections }: NavProps) {
  const [activeSection, setActiveSection] = useState('')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const sourceLabel = lang === 'zh' ? '源码' : 'Source'
  const allSections = [...sections, { id: 'source-explorer', title: sourceLabel }]

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id)
          }
        }
      },
      { rootMargin: '-80px 0px -60% 0px', threshold: 0.1 }
    )

    allSections.forEach((section) => {
      const el = document.getElementById(section.id)
      if (el) observer.observe(el)
    })

    return () => observer.disconnect()
  }, [sections])

  const otherLang = lang === 'en' ? 'zh' : 'en'

  return (
    <nav className="nav">
      <div className="nav-inner">
        <a href={`/${lang}`} className="nav-logo">
          <span className="nav-logo-icon">CC</span>
          <span>{nav.title}</span>
        </a>

        <div className={`nav-links ${mobileMenuOpen ? 'mobile-open' : ''}`}>
          {allSections.map((section, i) => (
            <a
              key={section.id}
              href={`#${section.id}`}
              className={`nav-link ${activeSection === section.id ? 'active' : ''}`}
              onClick={() => setMobileMenuOpen(false)}
            >
              {nav.sections[i] || section.title}
            </a>
          ))}
        </div>

        <div className="nav-actions">
          <div className="lang-switch">
            <Link
              href={`/en`}
              className={`lang-btn ${lang === 'en' ? 'active' : ''}`}
            >
              EN
            </Link>
            <Link
              href={`/zh`}
              className={`lang-btn ${lang === 'zh' ? 'active' : ''}`}
            >
              中文
            </Link>
          </div>
          <button
            className="nav-mobile-toggle"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? '✕' : '☰'}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div style={{
          padding: '12px 24px 16px',
          borderTop: '1px solid var(--border-primary)',
          display: 'flex',
          flexDirection: 'column',
          gap: '4px',
        }}>
          {allSections.map((section, i) => (
            <a
              key={section.id}
              href={`#${section.id}`}
              className={`nav-link ${activeSection === section.id ? 'active' : ''}`}
              onClick={() => setMobileMenuOpen(false)}
              style={{ padding: '10px 12px' }}
            >
              {nav.sections[i] || section.title}
            </a>
          ))}
        </div>
      )}
    </nav>
  )
}
