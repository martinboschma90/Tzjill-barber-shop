import { useState } from 'react'
import type { FaqItem } from '@/cms/content'

/** Dark FAQ cards, shared by the homepage and /faq. */
export function FaqList({ items, className = '' }: { items: FaqItem[]; className?: string }) {
  const [open, setOpen] = useState<string | null>(null)
  return (
<ul className={`space-y-3 ${className}`}>
      {items.map((item) => {
        const isOpen = open === item.id
        return (
          <li
            key={item.id}
            {...(isOpen ? { 'data-faq-open': '' } : {})}
            className={`group overflow-hidden rounded-[1.25rem] border transition-colors duration-300 sm:rounded-[1.5rem] ${
              isOpen
                ? 'border-white bg-white'
                : 'border-white/12 bg-white/[0.03] hover:border-white hover:bg-white'
            }`}
          >
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpen(isOpen ? null : item.id)}
              className="flex w-full items-center justify-between gap-6 px-6 py-5 text-left sm:px-7 sm:py-6"
            >
              <span
                className={`type-lead ${
                  isOpen
                    ? 'text-[#2c241c]'
                    : 'text-white group-hover:text-[#2c241c]'
                }`}
              >
                {item.question}
              </span>
              <span
                aria-hidden
                className={`type-ui shrink-0 transition-transform duration-[320ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                  isOpen ? 'rotate-45 text-[#2c241c]/70' : 'text-white/65 group-hover:text-[#2c241c]/70'
                }`}
              >
                +
              </span>
            </button>
            {item.answer.trim() ? (
              <div
                className={`grid transition-[grid-template-rows] duration-300 ease-out ${
                  isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                }`}
              >
                <div className="overflow-hidden">
                  <p
                    className={`type-lead px-6 pb-8 pr-8 sm:px-7 sm:pb-6 ${
                      isOpen
                        ? 'text-[#2c241c]/80'
                        : 'text-white/70 group-hover:text-[#2c241c]/80'
                    }`}
                  >
                    {item.answer}
                  </p>
                </div>
              </div>
            ) : null}
          </li>
        )
      })}
    </ul>
  )
}
