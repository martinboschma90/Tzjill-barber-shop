import { SiteText } from '@/cms/SiteText'
import { useMemo } from 'react'
import { Reveal } from '@/components/motion/Reveal'
import { useCms } from '@/cms/CmsContext'
import { FaqList } from '@/components/faq/FaqList'
import { visibleCategories } from '@/components/faq/visibleFaq'

export function HomeFaq() {
  const { content } = useCms()
  const categories = useMemo(
    () => visibleCategories(content.site.faqCategories ?? []),
    [content.site.faqCategories],
  )
  const items = useMemo(
    () => categories.flatMap((category) => category.items),
    [categories],
  )

  if (!items.length) return null

  return (
    <section data-cms-section="texts-HomeFaq" id="faq" className="text-white">
      <div className="content-wrap section-y">
        <div className="mx-auto max-w-3xl text-center">
            <p className="type-label inline-flex items-center justify-center gap-2 text-white/65">
              <span className="h-1.5 w-1.5 rounded-full bg-white/55" aria-hidden />
              <SiteText textKey="HomeFaq.1" />
            </p>
            <Reveal>
              <h2 className="type-headline mt-5">
                <SiteText textKey="HomeFaq.2" />
                <br />
                <SiteText textKey="HomeFaq.3" />
              </h2>
            </Reveal>
            <p className="type-lead mx-auto mt-5 max-w-lg text-white/55">
              <SiteText textKey="HomeFaq.4" />
            </p>
        </div>

        <FaqList items={items} className="mx-auto mt-10 max-w-2xl" />
      </div>
    </section>
  )
}