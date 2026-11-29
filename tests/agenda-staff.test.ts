import { describe, expect, it } from 'vitest'
import { agendaStaffFromLists, teamPortrait } from '@/lib/agendaStaff'
import { lookbookFiltersWithResults, lookbookImages } from '@/data/lookbook'

describe('agenda staff', () => {
  it('keeps real agenda names and photos and drops the any-barber row', () => {
    const photo = 'https://images.salonhub.nl/images/employees/ab/cd/portrait.jpeg?w=96&h=96&fit=crop'
    const staff = agendaStaffFromLists([
      [
        { id: '0', name: 'Geen voorkeur', any: true, photo: '' },
        { id: '2', name: 'Hassan', any: false, photo },
        { id: '1', name: 'Gullet', any: false, photo: '' },
      ],
      [{ id: '2', name: 'Hassan', any: false, photo }],
    ])
    expect(staff.map((member) => member.name)).toEqual(['Gullet', 'Hassan'])
    expect(staff.every((member) => member.role === '')).toBe(true)
    expect(staff[1]?.imageUrl).toContain('w=800')
    expect(staff[1]?.imageUrl).not.toContain('w=96')
    expect(teamPortrait('https://example.com/a.jpg')).toBe('https://example.com/a.jpg')
  })
})

describe('lookbook filters', () => {
  it('hides a filter that has no photos', () => {
    const labels = lookbookFiltersWithResults(lookbookImages).map((filter) => filter.label)
    expect(labels).toContain('Alle')
    expect(labels).toContain('Haircut')
    expect(labels).not.toContain('Kids')
    expect(lookbookFiltersWithResults([{ tags: ['kids'] }]).map((filter) => filter.id)).toEqual(['all', 'kids'])
  })
})
