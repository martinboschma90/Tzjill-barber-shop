import { describe, expect, it } from 'vitest'
import { hideBookingVendor } from '@/lib/hideBookingVendor'
import { siteText } from '@/cms/siteText'
import { createDefaultSiteContent } from '@/cms/content'
import { normalizeSiteContent } from '@/cms/mappers/site'

describe('hideBookingVendor', () => {
  it('keeps copy without the agenda vendor unchanged', () => {
    expect(hideBookingVendor('Boek online op deze site.')).toBe('Boek online op deze site.')
  })

  it('does not rewrite vendor CDN or widget URLs', () => {
    expect(hideBookingVendor('https://images.salonhub.nl/employee.jpg')).toBe(
      'https://images.salonhub.nl/employee.jpg',
    )
    expect(hideBookingVendor('/api/salonhub')).toBe('/api/salonhub')
  })

  it('removes the agenda vendor from visitor-facing sentences', () => {
    expect(hideBookingVendor('Boek online via Salonhub.')).toBe('Boek online.')
    expect(hideBookingVendor('Kies je kapper bij het boeken in Salonhub.')).toBe(
      'Kies je kapper bij het boeken online.',
    )
  })

  it('never returns the vendor name from default site texts', () => {
    const site = createDefaultSiteContent()
    expect(siteText(site, 'AboutPage.12')).not.toMatch(/salonhub/i)
    expect(siteText(site, 'LegalPage.7')).not.toMatch(/salonhub/i)
    expect(siteText(site, 'TeamPage.3')).not.toMatch(/salonhub/i)
  })

  it('strips the vendor from a published CMS FAQ before the public site renders it', () => {
    const site = normalizeSiteContent({
      name: 'Tzjill',
      tagline: 'A man’s world.',
      faqCategories: [
        {
          id: 'cat-1',
          title: 'Afspraak',
          items: [
            {
              id: 'q-101',
              question: 'Hoe maak ik een afspraak?',
              answer:
                'Boek online via Salonhub. Kies een behandeling, kapper en tijd. Je krijgt een bevestiging per mail.',
              visible: true,
            },
            {
              id: 'q-301',
              question: 'Knippen jullie ook kinderen?',
              answer: 'Ja, kinderen t/m 11 jaar. Boek de kids-behandeling in Salonhub.',
              visible: true,
            },
          ],
        },
      ],
    })
    expect(JSON.stringify(site.faqCategories)).not.toMatch(/salonhub/i)
    expect(site.faqCategories[0].items[0].answer).toContain('Boek online.')
  })
})
