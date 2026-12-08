export const PUBLIC_ROUTES = ['/', '/prijzen', '/lookbook', '/collabs', '/team', '/over-ons', '/contact', '/booking', '/faq', '/privacy', '/cookies'] as const
const LABELS: Record<string, string> = { '/prijzen': 'Prijzen', '/lookbook': 'Lookbook', '/collabs': 'Collabs', '/team': 'Team', '/over-ons': 'Over ons', '/contact': 'Contact', '/booking': 'Afspraak maken', '/faq': 'Veelgestelde vragen', '/privacy': 'Privacy', '/cookies': 'Cookies' }
export const HOME_DESCRIPTION = 'Barbershop in hartje Leeuwarden aan de Voorstreek. Knippen, fades, baard trimmen en hot towel shaves. Boek online je afspraak bij Tzjill Barber & Lounge.'
/** Eigen zoekresultaat-tekst per pagina. De homepage gebruikt de tekst uit het CMS. */
const DESCRIPTIONS: Record<string, string> = {
  '/prijzen': 'Prijzen van Tzjill Barber & Lounge in Leeuwarden: knippen vanaf €30, baard trimmen, scheren en kinderknipbeurten. Vaste tarieven, je betaalt aan de stoel.',
  '/lookbook': 'Fades, klassieke coupes en baardwerk uit de stoel bij Tzjill Barber & Lounge, Voorstreek 18 in Leeuwarden.',
  '/collabs': 'Guest barbers, merken en samenwerkingen van Tzjill Barber & Lounge in Leeuwarden.',
  '/team': 'Maak kennis met de barbers van Tzjill Barber & Lounge in Leeuwarden en boek bij je eigen kapper.',
  '/over-ons': 'Sinds 2016 de barbershop van Leeuwarden. Tzjill Barber & Lounge: maatwerk in knippen, baard en scheren aan de Voorstreek.',
  '/contact': 'Tzjill Barber & Lounge, Voorstreek 18, 8911 JP Leeuwarden. Openingstijden, telefoon 058 844 7025 en route.',
  '/booking': 'Boek online een afspraak bij Tzjill Barber & Lounge in Leeuwarden. Kies je behandeling, barber, dag en tijd.',
  '/faq': 'Veelgestelde vragen over afspraken, annuleren, te laat komen en kinderen knippen bij Tzjill Barber & Lounge.',
}
export function pageSeo(pathname: string, origin: string, name = 'Tzjill Barber & Lounge', homeDescription = HOME_DESCRIPTION) {
  const description = DESCRIPTIONS[pathname] ?? (homeDescription.trim() || HOME_DESCRIPTION)
  return { title: LABELS[pathname] ? `${LABELS[pathname]} | ${name}` : name, description, canonical: `${origin}${pathname === '/' ? '/' : pathname}`, image: `${origin}/brand/hero-poster.webp` }
}
export function escapeHtml(value: string) { return value.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]!) }
export function salonSchema(origin: string, name: string, phone: string, lines: string[], hours: { day: string; time: string }[] = []) {
  const days: Record<string, string> = { Maandag: 'Monday', Dinsdag: 'Tuesday', Woensdag: 'Wednesday', Donderdag: 'Thursday', Vrijdag: 'Friday', Zaterdag: 'Saturday', Zondag: 'Sunday' }
  return { '@context': 'https://schema.org', '@type': 'HairSalon', '@id': `${origin}/#salon`, name, url: `${origin}/`, telephone: phone, image: `${origin}/brand/hero-poster.webp`, address: { '@type': 'PostalAddress', streetAddress: lines[0] || 'Voorstreek 18', addressLocality: 'Leeuwarden', postalCode: lines[1]?.match(/\d{4}\s?[A-Z]{2}/)?.[0] || '8911 JP', addressCountry: 'NL' }, openingHoursSpecification: hours.flatMap((row) => { const match = row.time.match(/(\d{2}:\d{2})\s*[–-]\s*(\d{2}:\d{2})/); return match && days[row.day] ? [{ '@type': 'OpeningHoursSpecification', dayOfWeek: days[row.day], opens: match[1], closes: match[2] }] : [] }) }
}
export function renderSeoHtml(html: string, pathname: string, origin: string, noindex: boolean) {
  const seo = pageSeo(pathname, origin)
  const tags = `<meta name="robots" content="${noindex ? 'noindex, nofollow' : 'index, follow'}" />\n<link rel="canonical" href="${escapeHtml(seo.canonical)}" />\n<meta name="description" content="${escapeHtml(seo.description)}" />\n<meta property="og:type" content="website" />\n<meta property="og:title" content="${escapeHtml(seo.title)}" />\n<meta property="og:description" content="${escapeHtml(seo.description)}" />\n<meta property="og:url" content="${escapeHtml(seo.canonical)}" />\n<meta property="og:image" content="${escapeHtml(seo.image)}" />\n<meta name="twitter:card" content="summary_large_image" />\n<script type="application/ld+json" id="salon-schema">${JSON.stringify(salonSchema(origin, 'Tzjill Barber & Lounge', '+31588447025', ['Voorstreek 18', '8911 JP Leeuwarden'])).replace(/</g, '\\u003c')}</script>`
  return html.replace(/<title>[^<]*<\/title>/, `<title>${escapeHtml(seo.title)}</title>`).replace(/<meta\s+name="(?:robots|description)"\s+content="[^"]*"\s*\/?\s*>/g, '').replace(/<link rel="canonical"[^>]*>/g, '').replace(/<meta (?:property="og:[^"]+"|name="twitter:[^"]+")[^>]*>/g, '').replace(/<script type="application\/ld\+json" id="salon-schema">[\s\S]*?<\/script>/g, '').replace('</head>', `${tags}\n</head>`)
}
