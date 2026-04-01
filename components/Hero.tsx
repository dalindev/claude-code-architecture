'use client'

import { useEffect, useRef } from 'react'
import type { Lang } from '@/lib/i18n'

interface HeroProps {
  lang: Lang
  hero: {
    badge: string
    title: string
    subtitle: string
    stats: { label: string; value: string }[]
    cta: string
  }
  firstSectionId?: string
}

export default function Hero({ lang, hero, firstSectionId }: HeroProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animationId: number
    let particles: Array<{
      x: number; y: number; vx: number; vy: number;
      size: number; opacity: number; hue: number
    }> = []

    const resize = () => {
      canvas.width = canvas.offsetWidth * window.devicePixelRatio
      canvas.height = canvas.offsetHeight * window.devicePixelRatio
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio)
    }
    resize()
    window.addEventListener('resize', resize)

    // Initialize particles
    for (let i = 0; i < 50; i++) {
      particles.push({
        x: Math.random() * canvas.offsetWidth,
        y: Math.random() * canvas.offsetHeight,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        size: Math.random() * 2 + 0.5,
        opacity: Math.random() * 0.5 + 0.1,
        hue: Math.random() * 60 + 230, // purple-blue range
      })
    }

    const animate = () => {
      ctx.clearRect(0, 0, canvas.offsetWidth, canvas.offsetHeight)

      particles.forEach((p, i) => {
        p.x += p.vx
        p.y += p.vy

        if (p.x < 0 || p.x > canvas.offsetWidth) p.vx *= -1
        if (p.y < 0 || p.y > canvas.offsetHeight) p.vy *= -1

        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
        ctx.fillStyle = `hsla(${p.hue}, 70%, 70%, ${p.opacity})`
        ctx.fill()

        // Connect nearby particles
        particles.slice(i + 1).forEach((p2) => {
          const dx = p.x - p2.x
          const dy = p.y - p2.y
          const dist = Math.sqrt(dx * dx + dy * dy)
          if (dist < 120) {
            ctx.beginPath()
            ctx.moveTo(p.x, p.y)
            ctx.lineTo(p2.x, p2.y)
            ctx.strokeStyle = `hsla(250, 60%, 65%, ${0.08 * (1 - dist / 120)})`
            ctx.lineWidth = 0.5
            ctx.stroke()
          }
        })
      })

      animationId = requestAnimationFrame(animate)
    }
    animate()

    return () => {
      cancelAnimationFrame(animationId)
      window.removeEventListener('resize', resize)
    }
  }, [])

  // Split title to apply gradient to "Claude Code"
  const titleParts = hero.title.split(/(Claude Code)/g)

  return (
    <section className="hero">
      <div className="hero-bg" />
      <div className="hero-grid" />
      <canvas
        ref={canvasRef}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
        }}
      />
      <div className="hero-content">
        <div className="hero-badge">
          <span className="hero-badge-dot" />
          {hero.badge}
        </div>
        <h1 className="hero-title">
          {titleParts.map((part, i) =>
            part === 'Claude Code' ? (
              <span key={i} className="hero-title-gradient">{part}</span>
            ) : (
              <span key={i}>{part}</span>
            )
          )}
        </h1>
        <p className="hero-subtitle">{hero.subtitle}</p>
        <div className="hero-stats">
          {hero.stats.map((stat, i) => (
            <div key={i} className="hero-stat">
              <div className="hero-stat-value">{stat.value}</div>
              <div className="hero-stat-label">{stat.label}</div>
            </div>
          ))}
        </div>
        {firstSectionId && (
          <div className="hero-cta">
            <a href={`#${firstSectionId}`}>
              {hero.cta}
              <span style={{ fontSize: '18px' }}>↓</span>
            </a>
          </div>
        )}
      </div>
    </section>
  )
}
