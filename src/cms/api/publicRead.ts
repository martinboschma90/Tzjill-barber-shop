import { fetchPublicSnapshot } from '@/cms/api/publicSnapshot'
import { normalizeSiteContent } from '@/cms/mappers/site'
import { restGet, publicStorageUrl } from '@/lib/publicRest'
import { isSupabaseConfigured } from '@/lib/supabaseEnv'
import type { TeamMember } from '@/types/team'
import type { SiteContent } from '@/cms/content'

function teamFromUnknown(data: unknown): TeamMember[] {
  if (!Array.isArray(data)) return []
  return data.filter(
    (item): item is TeamMember =>
      Boolean(item) &&
      typeof item === 'object' &&
      typeof (item as TeamMember).name === 'string',
  )
}

export async function fetchPublicMediaUrl(
  mediaId: string,
): Promise<string | null> {
  if (!isSupabaseConfigured || !mediaId) return null
  const data = await restGet<{ storage_path: string }[]>(
    `media_assets?id=eq.${encodeURIComponent(mediaId)}&select=storage_path&limit=1`,
  )
  const path = data?.[0]?.storage_path
  if (!path) return null
  return publicStorageUrl(path)
}

/** The published CMS document is the only public source. No legacy tables, no drafts. */
export async function fetchPublicContent(): Promise<{ site: SiteContent; team: TeamMember[] } | null> {
  const blob = await fetchPublicSnapshot()
  if (!blob || !blob.site || typeof blob.site !== 'object') return null
  return { site: normalizeSiteContent(blob.site), team: teamFromUnknown(blob.team) }
}
