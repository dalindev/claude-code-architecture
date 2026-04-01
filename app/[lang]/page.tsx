import { content, type Lang } from '@/lib/i18n'
import Navigation from '@/components/Navigation'
import Hero from '@/components/Hero'
import Section from '@/components/Section'
import SourceExplorer from '@/components/SourceExplorer'
import ArchDiagram from '@/components/ArchDiagram'

export function generateStaticParams() {
  return [{ lang: 'en' }, { lang: 'zh' }]
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { lang: langParam } = await params
  const lang = (langParam === 'zh' ? 'zh' : 'en') as Lang
  const c = content[lang]

  return (
    <>
      <Navigation lang={lang} nav={c.nav} sections={c.sections} />
      <Hero lang={lang} hero={c.hero} firstSectionId={c.sections[0]?.id} />
      <main className="main-content">
        <ArchDiagram lang={lang} />
        {c.sections.map((section, index) => (
          <Section key={section.id} section={section} index={index} />
        ))}
        <SourceExplorer lang={lang} />
      </main>
      <footer className="footer">
        <div className="footer-inner">
          {c.footer.text}
        </div>
      </footer>
    </>
  )
}
