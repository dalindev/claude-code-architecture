import type { Metadata } from 'next'
import { content, type Lang } from '@/lib/i18n'

export function generateStaticParams() {
  return [{ lang: 'en' }, { lang: 'zh' }]
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang: langParam } = await params
  const lang = (langParam === 'zh' ? 'zh' : 'en') as Lang
  const c = content[lang]
  return {
    title: c.meta.title,
    description: c.meta.description,
  }
}

export default async function LangLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ lang: string }>
}) {
  const { lang: langParam } = await params
  const lang = langParam === 'zh' ? 'zh' : 'en'

  return (
    <html lang={lang}>
      <body>{children}</body>
    </html>
  )
}
