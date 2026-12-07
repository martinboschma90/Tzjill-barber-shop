import { team as defaultTeam } from '@/data/site'
import { createDefaultSiteContent, type CmsContent } from '@/cms/content'

/** Default site and team for a fresh CMS. */
export function createDefaultContent(): CmsContent {
  return {
    site: createDefaultSiteContent(),
    team: defaultTeam.map((member) => ({ ...member })),
  }
}
