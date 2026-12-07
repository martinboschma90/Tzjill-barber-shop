import { createContext, useContext } from 'react'
import type { TeamMember } from '@/types/team'
import type { CmsContent, SiteContent } from '@/cms/content'

export type ContentSyncStatus = 'synced' | 'pending' | 'draft_saved' | 'live'

export type CmsContextValue = {
  content: CmsContent
  savedAt: number | null
  publishedAt: number | null
  contentSyncStatus: ContentSyncStatus
  needsPublish: boolean
  siteSyncError: string | null
  setSite: (updater: (site: SiteContent) => SiteContent) => void
  setTeam: (updater: (team: TeamMember[]) => TeamMember[]) => void
  saveDraft: () => Promise<{ error: string | null }>
  publishLive: () => Promise<{ error: string | null }>
  resetContent: () => void
}

export const CmsContext = createContext<CmsContextValue | null>(null)

export function useCms() {
  const ctx = useContext(CmsContext)
  if (!ctx) {
    throw new Error('useCms must be used within a content provider')
  }
  return ctx
}
