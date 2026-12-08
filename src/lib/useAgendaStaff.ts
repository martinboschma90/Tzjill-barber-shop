import { useEffect, useState } from 'react'
import type { TeamMember } from '@/types/team'
import { loadAgendaStaff } from '@/lib/agendaStaff'
import { storageGet, storageSet } from '@/lib/safeStorage'

const CACHE_KEY = 'tzjill-agenda-staff-v1'

function cachedStaff(): TeamMember[] {
  try {
    const parsed = JSON.parse(storageGet(CACHE_KEY) || '[]')
    return Array.isArray(parsed) ? parsed.filter((m) => m && typeof m.name === 'string' && m.name.trim()) : []
  } catch {
    return []
  }
}

/** null while the public agenda roster is still loading. Falls back to the last roster this browser saw. */
export function useAgendaStaff(enabled: boolean): TeamMember[] | null {
  const [members, setMembers] = useState<TeamMember[] | null>(enabled ? null : [])

  useEffect(() => {
    if (!enabled) return
    let cancelled = false
    loadAgendaStaff()
      .then((next) => {
        if (next.length) storageSet(CACHE_KEY, JSON.stringify(next))
        if (!cancelled) setMembers(next.length ? next : cachedStaff())
      })
      .catch(() => {
        if (!cancelled) setMembers(cachedStaff())
      })
    return () => {
      cancelled = true
    }
  }, [enabled])

  return enabled ? members : []
}
