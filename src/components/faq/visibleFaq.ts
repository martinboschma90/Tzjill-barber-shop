import type { FaqCategory } from '@/cms/content'

export function visibleCategories(categories: FaqCategory[]): FaqCategory[] {
  return categories
    .filter((category) => category.visible)
    .map((category) => ({
      ...category,
      items: category.items.filter((item) => item.visible && item.question.trim()),
    }))
    .filter((category) => category.items.length > 0)
}
