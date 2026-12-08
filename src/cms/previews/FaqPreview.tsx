import { useCms } from '@/cms/CmsProvider'
import { PreviewFrame } from '@/cms/previews/PreviewFrame'
import { FaqPage } from '@/pages/FaqPage'

export function FaqPreview() {
  const { content } = useCms()
  return (
    <PreviewFrame label="FAQ">
      {content.site.faqVisible !== false ? (
        <FaqPage />
      ) : (
        <p className="px-6 py-10 text-sm text-neutral-500">
          De FAQ-pagina staat uit. Zet hem aan om een voorbeeld te zien.
        </p>
      )}
    </PreviewFrame>
  )
}
