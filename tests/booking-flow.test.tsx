import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { BookingFlow } from '@/components/booking/BookingFlow'
import { PublicContentProvider } from '@/cms/PublicContentProvider'
import { CmsPreviewModeProvider } from '@/cms/previews/PreviewMode'
const api = vi.hoisted(() => ({ treatments: vi.fn(), employees: vi.fn(), dates: vi.fn(), times: vi.fn(), book: vi.fn(), verify: vi.fn() }))
vi.mock('@/lib/supabaseEnv', () => ({ isSupabaseConfigured: false, SUPABASE_URL: '', SUPABASE_ANON_KEY: '', SUPABASE_DB_SCHEMA: 'tzjill', SUPABASE_MEDIA_BUCKET: 'tzjill-media' }))
vi.mock('@/lib/salonhubApi', () => ({ loadTreatments: api.treatments, loadEmployees: api.employees, loadDates: api.dates, loadTimes: api.times, bookAppointment: api.book, verifyAppointment: api.verify }))
afterEach(() => vi.clearAllMocks())
async function toConfirmation(preview = false) {
  const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1)
  const day = `${tomorrow.getFullYear()}-${String(tomorrow.getMonth() + 1).padStart(2, '0')}-${String(tomorrow.getDate()).padStart(2, '0')}`
  api.treatments.mockResolvedValue({ treatments: [{ id: '66', name: 'Haircut', groupId: 'male', group: 'Heren', section: 'Haircut', minutes: 30, priceLabel: '€30', priceCents: 3000 }] })
  api.employees.mockResolvedValue({ employees: [{ id: '0', name: 'Geen voorkeur', any: true, photo: '' }] })
  api.dates.mockResolvedValue({ dates: [day] }); api.times.mockResolvedValue({ times: ['12:00:00'] })
  render(<PublicContentProvider>{preview ? <CmsPreviewModeProvider><BookingFlow /></CmsPreviewModeProvider> : <BookingFlow />}</PublicContentProvider>)
  await waitFor(() => expect(screen.getByRole('button', { name: /Haircut 30 min/ })).toBeTruthy())
  fireEvent.click(screen.getByRole('button', { name: /Haircut 30 min/ }))
  await waitFor(() => expect((screen.getByRole('button', { name: 'Kies een kapper' }) as HTMLButtonElement).disabled).toBe(false))
  fireEvent.click(screen.getByRole('button', { name: 'Kies een kapper' }))
  const cell = await screen.findByRole('gridcell', { name: new Intl.DateTimeFormat('nl-NL', { weekday: 'long', day: 'numeric', month: 'long' }).format(tomorrow) })
  fireEvent.click(cell); fireEvent.click(await screen.findByRole('button', { name: '12:00', exact: true }))
  await waitFor(() => expect((screen.getByRole('button', { name: 'Verder' }) as HTMLButtonElement).disabled).toBe(false))
  fireEvent.click(screen.getByRole('button', { name: 'Verder' }))
  expect(await screen.findByRole('heading', { name: 'Bevestig je afspraak' })).toBeTruthy()
  expect(screen.getByText(/binnen 12 uur afzeggen kost €20/i)).toBeTruthy()
  expect(screen.getAllByText('Haircut').length).toBe(1)
  expect(screen.getByText('30 min')).toBeTruthy()
  expect(screen.getByText('€30')).toBeTruthy()
  expect(screen.getByRole('link', { name: 'Privacy' }).getAttribute('href')).toBe('/privacy')
  expect(screen.queryByRole('checkbox')).toBeNull()
  fireEvent.change(screen.getByLabelText('Voornaam'), { target: { value: 'Test' } })
  fireEvent.change(screen.getByLabelText('E-mail'), { target: { value: 'test@example.com' } })
  fireEvent.change(screen.getByLabelText('Telefoon'), { target: { value: '0612345678' } })
}
describe('booking confirmation with isolated Salonhub responses', () => {
  it('blocks an appointment submission from the CMS preview', async () => {
    await toConfirmation(true)
    const button = screen.getByRole('button', { name: 'Afspraak bevestigen' })
    fireEvent.submit(document.getElementById(button.getAttribute('form')!)!)
    expect(api.book).not.toHaveBeenCalled()
    expect(screen.getByRole('heading', { name: 'Bevestig je afspraak' })).toBeTruthy()
  })
  it('renders confirmed state and ignores duplicate submission before the request completes', async () => {
    let finish!: (value: unknown) => void
    api.book.mockImplementation(() => new Promise((resolve) => { finish = resolve }))
    await toConfirmation()
    const button = screen.getByRole('button', { name: 'Afspraak bevestigen' })
    const form = document.getElementById(button.getAttribute('form')!)!
    fireEvent.submit(form); fireEvent.submit(form)
    expect(api.book).toHaveBeenCalledTimes(1)
    expect(api.book.mock.calls[0]?.[1]).toMatchObject({ treatmentName: 'Haircut', minutes: 30 })
    finish({ status: 'confirmed', appointmentId: '123' })
    expect(await screen.findByRole('heading', { name: 'Afspraak staat' })).toBeTruthy()
  })
  it('drops a late day list when the customer goes back', async () => {
    let finish!: (value: unknown) => void
    api.treatments.mockResolvedValue({ treatments: [{ id: '66', name: 'Haircut', groupId: 'male', group: 'Heren', section: 'Haircut', minutes: 30, priceLabel: '€30', priceCents: 3000 }] })
    api.employees.mockResolvedValue({ employees: [{ id: '1', name: 'Ada', any: false, photo: '' }, { id: '2', name: 'Ben', any: false, photo: '' }] })
    api.dates.mockImplementation(() => new Promise((resolve) => { finish = resolve }))
    render(<PublicContentProvider><BookingFlow /></PublicContentProvider>)
    await waitFor(() => expect(screen.getByRole('button', { name: /Haircut 30 min/ })).toBeTruthy())
    fireEvent.click(screen.getByRole('button', { name: /Haircut 30 min/ }))
    await waitFor(() => expect((screen.getByRole('button', { name: 'Kies een kapper' }) as HTMLButtonElement).disabled).toBe(false))
    fireEvent.click(screen.getByRole('button', { name: 'Kies een kapper' }))
    fireEvent.click(await screen.findByRole('button', { name: 'Ada' }))
    fireEvent.click(screen.getByRole('button', { name: 'Kies dag en tijd' }))
    fireEvent.click(screen.getByRole('button', { name: '← Terug' }))
    finish({ dates: ['2099-01-01'] })
    await waitFor(() => expect(screen.getByRole('button', { name: 'Kies dag en tijd' })).toBeTruthy())
    expect(screen.queryByRole('gridcell', { name: /2099/ })).toBeNull()
  })
  it('keeps the customer in the flow when the server rejects a booking', async () => {
    api.book.mockRejectedValue(new Error('Dit tijdstip is net vergeven.'))
    await toConfirmation(); fireEvent.submit(document.getElementById(screen.getByRole('button', { name: 'Afspraak bevestigen' }).getAttribute('form')!)!)
    expect(await screen.findByText('Dit tijdstip is net vergeven.')).toBeTruthy()
    expect(screen.getByLabelText('Voornaam').getAttribute('value')).toBe('Test')
  })
  it('does not continue with a stale catalog when Salonhub treatments fail', async () => {
    api.treatments.mockRejectedValue(new Error('offline'))
    render(<PublicContentProvider><BookingFlow /></PublicContentProvider>)
    expect(await screen.findByRole('alert')).toBeTruthy()
    expect((screen.getByRole('button', { name: 'Kies een kapper' }) as HTMLButtonElement).disabled).toBe(true)
    expect(api.employees).not.toHaveBeenCalled()
  })
})
