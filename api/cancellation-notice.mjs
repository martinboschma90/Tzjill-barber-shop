/** The fee window recorded on the booking screen. The older FAQ line only asked for 24 hours notice. */
export const STORED_CANCEL_ANSWER =
  'Laat het zo vroeg mogelijk weten, bij voorkeur 24 uur van tevoren, via de bevestiging of telefonisch.'

export const CANCELLATION_NOTICE =
  'Laat het zo vroeg mogelijk weten, via de bevestiging of telefonisch. Niet komen of binnen 12 uur afzeggen kost €20.'

export function alignCancellationAnswer(value) {
  if (typeof value !== 'string') return value
  const trimmed = value.trim()
  if (trimmed === STORED_CANCEL_ANSWER || trimmed === CANCELLATION_NOTICE) return CANCELLATION_NOTICE
  return value
}

export function alignCancellationInSite(site) {
  if (!site || typeof site !== 'object' || !Array.isArray(site.faqCategories)) return site
  return {
    ...site,
    faqCategories: site.faqCategories.map((category) => {
      if (!category || typeof category !== 'object' || !Array.isArray(category.items)) return category
      return {
        ...category,
        items: category.items.map((item) =>
          item && typeof item === 'object'
            ? { ...item, answer: alignCancellationAnswer(item.answer) }
            : item,
        ),
      }
    }),
  }
}
