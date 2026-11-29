import type { TeamMember } from '@/types/artist'
import type { LiveEmployee } from '@/lib/salonhubApi'
import { loadEmployees, loadTreatments } from '@/lib/salonhubApi'

/** Larger crop of the same public portrait. Booking avatars stay small. */
export function teamPortrait(photo: string): string {
  const raw = photo.trim()
  if (!raw) return ''
  try {
    const url = new URL(raw)
    if (url.protocol !== 'https:' || url.hostname !== 'images.salonhub.nl') return raw
    url.searchParams.set('w', '800')
    url.searchParams.set('h', '1066')
    url.searchParams.set('fit', 'crop')
    return url.toString()
  } catch {
    return raw
  }
}

/** Names and photos from the public agenda. No roles or biographies. */
export function agendaStaffFromLists(lists: readonly LiveEmployee[][]): TeamMember[] {
  const byId = new Map<string, TeamMember>()
  for (const list of lists) {
    for (const person of list) {
      if (person.any || !person.name.trim() || byId.has(person.id)) continue
      byId.set(person.id, {
        id: person.id,
        name: person.name.trim(),
        role: '',
        imageUrl: teamPortrait(person.photo),
      })
    }
  }
  return [...byId.values()].sort((a, b) => a.name.localeCompare(b.name, 'nl'))
}

let inflight: Promise<TeamMember[]> | null = null

export function loadAgendaStaff(): Promise<TeamMember[]> {
  if (inflight) return inflight
  const session = crypto.randomUUID()
  inflight = loadTreatments(session)
    .then(async ({ treatments }) => {
      const ids = [...new Set(treatments.map((item) => item.id).filter(Boolean))]
      const lists = await Promise.all(
        ids.map((id) => loadEmployees(session, id).then((result) => result.employees).catch(() => [])),
      )
      return agendaStaffFromLists(lists)
    })
    .catch((error: unknown) => {
      inflight = null
      throw error
    })
  return inflight
}
