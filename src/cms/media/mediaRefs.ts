import type { CmsContent } from '@/cms/content'
import { parseMediaRef } from '@/cms/media/refs'

export function collectMediaRefIds(
  value: unknown,
  ids: Set<string> = new Set(),
): Set<string> {
  if (typeof value === 'string') {
    const id = parseMediaRef(value)
    if (id) ids.add(id)
    return ids
  }
  if (Array.isArray(value)) {
    for (const item of value) collectMediaRefIds(item, ids)
    return ids
  }
  if (value && typeof value === 'object') {
    for (const item of Object.values(value as Record<string, unknown>)) {
      collectMediaRefIds(item, ids)
    }
  }
  return ids
}

export function countUnsyncedMediaUrls(content: CmsContent): number {
  return collectMediaRefIds(content).size
}
