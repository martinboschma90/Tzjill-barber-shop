import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import type { CmsContent } from '@/cms/content'
import { normalizeSiteContent } from '@/cms/mappers/site'
import type { Json } from '@/lib/database.types'
import { projectPublishedFromDraft } from '@/cms/api/publicSnapshot'


function asJson(value: unknown): Json {
  return value as Json
}

function parseCmsBlob(data: unknown): CmsContent | null {
  if (!data || typeof data !== 'object') return null
  const parsed = data as CmsContent
  if (!parsed.site || !Array.isArray(parsed.team)) {
    return null
  }
  return {
    site: normalizeSiteContent(parsed.site),
    team: parsed.team,
  }
}

type AdminDocumentRow = {
  draft: unknown
  published: unknown
  updated_at: string | null
  revision: string | null
}

function publishedMatchesDraft(content: CmsContent, published: unknown): boolean {
  const live = parseCmsBlob(published)
  if (!live) return false
  const projected = projectPublishedFromDraft(content)
  return (
    JSON.stringify(projected) ===
    JSON.stringify({
      site: live.site,
      team: live.team,
    })
  )
}

export async function fetchCmsContentBlob(): Promise<{
  content: CmsContent
  updatedAt: number
  revision: string
  publishedAt: number | null
  needsPublish: boolean
} | null> {
  if (!isSupabaseConfigured || !supabase) return null
  const { data, error } = await supabase.rpc('tzjill_admin_document')
  if (error) throw new Error("CMS ophalen mislukt. Er is niets teruggeschreven.")
  const row = data as AdminDocumentRow | null
  if (!row?.draft) return null
  const content = parseCmsBlob(row.draft)
  if (!content) throw new Error("De opgeslagen CMS-inhoud is ongeldig. Er is niets teruggeschreven.")
  const updatedAt = row.updated_at ? new Date(row.updated_at).getTime() : Date.now()
  const revision = row.updated_at ?? row.revision ?? ''
  const inSync = publishedMatchesDraft(content, row.published)
  return {
    content,
    updatedAt,
    revision,
    publishedAt: inSync ? updatedAt : null,
    needsPublish: !inSync,
  }
}

/** Publish the complete document as one atomic row. Exact server revision prevents lost updates. */
export async function pushCmsSnapshot(
  content: CmsContent,
  expectedRevision: string | null,
  publish = false,
): Promise<{ error: string | null; updatedAt: number | null; revision: string | null }> {
  if (!supabase) return { error: 'Supabase is not configured', updatedAt: null, revision: expectedRevision }
  const p_expected = expectedRevision ? expectedRevision : null
  const { data, error } = await supabase.rpc('tzjill_save_document', {
      // The database contract still expects an `artists` array; Tzjill has none.
    p_draft: asJson({ site: content.site, team: content.team, artists: [] }),
    p_publish: publish,
    p_expected,
  })
  if (error) {
    const conflict =
      error.code === '40001' ||
      error.message?.toLowerCase().includes('conflict')
    return {
      error: conflict
        ? 'De inhoud is intussen elders gewijzigd. Je wijzigingen blijven lokaal bewaard. Herlaad en vergelijk vóór je opnieuw opslaat.'
        : 'Opslaan mislukt. Je wijzigingen blijven lokaal bewaard. Herlaad om opnieuw te verbinden.',
      updatedAt: null,
      revision: expectedRevision,
    }
  }
  const row = data as AdminDocumentRow | null
  const updatedAt = row?.updated_at ? Date.parse(row.updated_at) : null
  const revision = row?.updated_at ?? expectedRevision
  return { error: null, updatedAt, revision }
}
