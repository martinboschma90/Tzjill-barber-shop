import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { LocationMap } from '@/components/contact/LocationMap'

describe('location map', () => {
  it('creates the Google frame only after Kaart laden', () => {
    render(<LocationMap />)
    expect(screen.queryByTitle('Tzjill Barber & Lounge op de kaart')).toBeNull()
    expect(screen.getByRole('link', { name: 'Route →' }).getAttribute('href')).toMatch(/google\.com\/maps\/dir/)
    fireEvent.click(screen.getByRole('button', { name: 'Kaart laden' }))
    expect(screen.getByTitle('Tzjill Barber & Lounge op de kaart').getAttribute('src')).toMatch(/google\.com\/maps/)
    expect(screen.queryByRole('button', { name: 'Kaart laden' })).toBeNull()
  })
})
