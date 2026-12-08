import { SiteText } from '@/cms/SiteText'
import { Navigate } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell'
import { PageFrame } from '@/components/layout/PageFrame'
import { PageIntro } from '@/components/layout/PageIntro'
import { FaqList } from '@/components/faq/FaqList'
import { visibleCategories } from '@/components/faq/visibleFaq'
import { useCms } from '@/cms/CmsContext'

export function FaqPage() {
  const { content } = useCms()
  const { site } = content

  if (site.faqVisible === false) {
    return <Navigate to="/" replace />
  }

  return (
    <AppShell navVariant="wordmark">
      <PageFrame>
        <PageIntro
          kicker={<SiteText textKey="FaqPage.kicker" />}
          title={site.faqTitle.trim()}
          intro={site.faqIntro.trim()}
        />
        <FaqList
          items={visibleCategories(site.faqCategories ?? []).flatMap((category) => category.items)}
          className="mt-12 max-w-3xl"
        />
      </PageFrame>
    </AppShell>
  )
}
