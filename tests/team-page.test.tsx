import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeAll, describe, expect, it, vi } from 'vitest'
import { TeamPage } from '@/pages/TeamPage'
import { PublicContentProvider } from '@/cms/PublicContentProvider'

vi.mock('@/lib/supabaseEnv', () => ({
  isSupabaseConfigured: false,
  SUPABASE_URL: '',
  SUPABASE_ANON_KEY: '',
  SUPABASE_DB_SCHEMA: 'tzjill',
  SUPABASE_MEDIA_BUCKET: 'tzjill-media',
}))
vi.mock('@/lib/salonhubApi', () => ({
  loadTreatments: vi.fn(async () => ({
    treatments: [{ id: '66', name: 'Haircut', groupId: 'male', group: 'Heren', section: 'Haircut', minutes: 30, priceLabel: '€30', priceCents: 3000 }],
  })),
  loadEmployees: vi.fn(async () => ({
    employees: [
      { id: '0', name: 'Geen voorkeur', any: true, photo: '' },
      { id: '4', name: 'Theo', any: false, photo: 'https://images.salonhub.nl/images/employees/aa/bb/theo.jpeg?w=96&h=96&fit=crop' },
    ],
  })),
  loadDates: vi.fn(),
  loadTimes: vi.fn(),
  bookAppointment: vi.fn(),
  verifyAppointment: vi.fn(),
}))

beforeAll(() => {
  window.matchMedia = ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => undefined,
    removeListener: () => undefined,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    dispatchEvent: () => false,
  })) as typeof window.matchMedia
})

describe('team page', () => {
  it('shows agenda names and photos when the CMS team is empty', async () => {
    render(
      <MemoryRouter>
        <PublicContentProvider>
          <TeamPage />
        </PublicContentProvider>
      </MemoryRouter>,
    )
    expect(await screen.findByText('Theo')).toBeTruthy()
    expect(screen.queryByText(/placeholder-team/i)).toBeNull()
    expect(screen.queryByText('Geen voorkeur')).toBeNull()
    expect(screen.getByRole('img', { name: 'Theo' }).getAttribute('src')).toContain('images.salonhub.nl')
  })
})
