import { useEffect, useState } from 'react'
import type { TeamMember } from '@/types/artist'
import { loadAgendaStaff } from '@/lib/agendaStaff'

/** null while the public agenda roster is still loading. */
export function useAgendaStaff(enabled: boolean): TeamMember[] | null {
  const [members, setMembers] = useState<TeamMember[] | null>(enabled ? null : [])

  useEffect(() => {
    if (!enabled) return
    let cancelled = false
    loadAgendaStaff()
      .then((next) => {
        if (!cancelled) setMembers(next)
      })
      .catch(() => {
        if (!cancelled) setMembers([])
      })
    return () => {
      cancelled = true
    }
  }, [enabled])

  return enabled ? members : []
}
