import { useMemo, useState } from 'react'
import type { FaqCategory, FaqItem } from '@/cms/content'

type FaqHubProps = {
  title: string
  intro: string
  categories: FaqCategory[]
}

function visibleCategories(categories: FaqCategory[]): FaqCategory[] {
  return categories
    .filter((category) => category.visible)
    .map((category) => ({
      ...category,
      items: category.items.filter((item) => item.visible),
    }))
    .filter((category) => category.items.length > 0)
}

function FaqAccordionItem({
  item,
  open,
  onToggle,
}: {
  item: FaqItem
  open: boolean
  onToggle: () => void
}) {
  return (
    <div className="border-b border-ink/10" {...(open ? { 'data-faq-open': '' } : {})}>
      <button
        type="button"
        aria-expanded={open}
        onClick={onToggle}
        className="flex w-full items-start justify-between gap-4 py-4 text-left transition-opacity hover:opacity-80"
      >
        <span className="type-body text-[0.95rem] font-medium text-ink sm:text-base">
          {item.question}
        </span>
        <span
          aria-hidden
          className={`type-ui mt-0.5 shrink-0 text-xs text-ink/45 transition-transform ${
            open ? 'rotate-45' : ''
          }`}
        >
          +
        </span>
      </button>
      {open ? (
        <div className="pb-8 pr-10 sm:pb-4 sm:pr-8">
          <p className="type-body text-sm text-ink/60 sm:text-[0.95rem]">
            {item.answer}
          </p>
        </div>
      ) : null}
    </div>
  )
}

/** Tabbed FAQ hub — one category visible at a time. */
export function FaqHub({ title, intro, categories }: FaqHubProps) {
  const items = useMemo(
    () => visibleCategories(categories).flatMap((category) => category.items),
    [categories],
  )
  const [openId, setOpenId] = useState<string | null>(null)

  if (!items.length) {
    return (
      <p className="type-body text-sm text-ink/40">
        Er staan nog geen vragen.
      </p>
    )
  }

  return (
    <div>
      {title.trim() ? (
        <header className="mb-8 max-w-xl sm:mb-10">
          <h1 className="type-display text-[clamp(2rem,5vw,3.25rem)] text-ink">
            {title}
          </h1>
          {intro.trim() ? (
            <p className="type-body mt-4 text-base text-ink/60">{intro}</p>
          ) : null}
        </header>
      ) : null}

      <div className="border-t border-ink/10">
        {items.map((item) => (
          <FaqAccordionItem
            key={item.id}
            item={item}
            open={openId === item.id}
            onToggle={() =>
              setOpenId((current) => (current === item.id ? null : item.id))
            }
          />
        ))}
      </div>
    </div>
  )
}
