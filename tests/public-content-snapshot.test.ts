import { describe, expect, it } from 'vitest'
import { publicSnapshot } from '../api/content.js'

/** Copy currently stored in the published CMS FAQ. Visitors must not receive the vendor name. */
const PUBLISHED_FAQ = {
  faqCategories: [
    {
      id: 'cat-1',
      items: [
        {
          id: 'q-101',
          answer:
            'Boek online via Salonhub. Kies een behandeling, kapper en tijd. Je krijgt een bevestiging per mail.',
          visible: true,
          question: 'Hoe maak ik een afspraak?',
        },
      ],
      title: 'Afspraak',
      visible: true,
    },
    {
      id: 'cat-3',
      items: [
        {
          id: 'q-301',
          answer:
            'Ja, kinderen t/m 11 jaar. Zelfde precisie, rustiger tempo. Boek de kids-behandeling in Salonhub.',
          visible: true,
          question: 'Knippen jullie ook kinderen?',
        },
      ],
      title: 'Kids',
      visible: true,
    },
  ],
  bookingTreatments: [{ salonhubTreatmentId: '66', label: 'Haircut', active: true, sortOrder: 0 }],
  texts: { 'LegalPage.7': 'De website gebruikt Vercel, Supabase, Salonhub voor afspraken en een e-maildienst.' },
}

function visitorCopy(site: { faqCategories?: unknown; texts?: unknown; bookingTitle?: unknown; bookingIntro?: unknown }) {
  return JSON.stringify({
    faqCategories: site.faqCategories,
    texts: site.texts,
    bookingTitle: site.bookingTitle,
    bookingIntro: site.bookingIntro,
  })
}

describe('public content snapshot', () => {
  it('strips stored vendor copy, keeps kids booking info, and leaves technical ids and CDN urls alone', () => {
    const snapshot = publicSnapshot({
      site: {
        ...PUBLISHED_FAQ,
        about: ['Portret van https://images.salonhub.nl/employee.jpg'],
      },
      team: [{ name: 'Ada' }],
      artists: [],
    })
    expect(visitorCopy(snapshot.site)).not.toMatch(/salonhub/i)
    expect(snapshot.site.faqCategories[1].items[0].answer).toMatch(/kinderen t\/m 11/i)
    expect(snapshot.site.faqCategories[1].items[0].answer).toMatch(/kids-behandeling/i)
    expect(snapshot.site.faqCategories[1].items[0].answer).toMatch(/online/i)
    expect(snapshot.site.bookingTreatments[0].salonhubTreatmentId).toBe('66')
    expect(snapshot.site.about[0]).toBe('Portret van https://images.salonhub.nl/employee.jpg')
  })

  it('stays clean if the same published blob is projected again after a CMS save', () => {
    const first = publicSnapshot({ site: PUBLISHED_FAQ, team: [], artists: [] })
    const again = publicSnapshot({ site: first.site, team: first.team, artists: first.artists })
    expect(visitorCopy(again.site)).not.toMatch(/salonhub/i)
    expect(again.site.faqCategories[1].items[0].answer).toMatch(/kids-behandeling/i)
    expect(again.site.bookingTreatments[0].salonhubTreatmentId).toBe('66')
  })
})
