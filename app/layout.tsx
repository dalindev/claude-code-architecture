import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Claude Code Architecture Deep Dive',
  description: 'An in-depth analysis of Claude Code\'s world-class architecture and design patterns',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
