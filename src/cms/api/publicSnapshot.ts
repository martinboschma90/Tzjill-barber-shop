import type { CmsContent } from '@/cms/content'
import { alignCancellationInSite } from '@/lib/cancellationNotice'
import { hideVendorInPublicSite } from '@/lib/hideBookingVendor'

export type PublicSnapshot = { site: unknown; team: unknown[] }

/** Same projection as tzjill.build_published / api/content publicSnapshot. */
export function projectPublishedFromDraft(content: CmsContent): PublicSnapshot {
  return {
    site: alignCancellationInSite(hideVendorInPublicSite(content.site)) as CmsContent['site'],
    team: content.team.filter((member) => member.name.trim()),
  }
}
let inflight: Promise<PublicSnapshot | null> | null = null
/** Share one request across the public site and team. Never return CMS drafts. */
export function fetchPublicSnapshot(): Promise<PublicSnapshot | null> {
  if (inflight) return inflight
  inflight = fetch('/api/content', { cache: 'no-store', signal: AbortSignal.timeout(8000) }).then(async (response) => {
    if (!response.ok) return null
    const data = await response.json()
    return data && typeof data.site === 'object' && Array.isArray(data.team) ? data as PublicSnapshot : null
  }).catch(() => null).finally(() => { inflight = null })
  return inflight
}
