import {
  cloneCollabs,
  cloneLookbook,
  cloneProducts,
  cloneShopMenu,
  cloneTreatments,
  createDefaultSiteContent,
  type ContactItem,
  type FaqCategory,
  type FaqItem,
  type HomeTreatment,
  type LegalInfo,
  type LegalLink,
  type LookbookImage,
  type ShopCollab,
  type ShopMenuCategory,
  type ShopMenuGroup,
  type BookingTreatmentSetting,
  type ShopMenuItem,
  type ShopProduct,
  type SiteContent,
} from '@/cms/content'
import { cloneFaqCategories, isLeftoverPromoterFaq } from '@/data/faq'
import { isNotypeHost } from '@/lib/publicSiteUrl'
import { hideBookingVendor } from '@/lib/hideBookingVendor'
import { defaultNavLinks } from '@/lib/siteNav'
import { normalizeRosterGlowPreset } from '@/cms/rosterGlow'
import type { Json } from '@/lib/database.types'
import type { SiteNavLink } from '@/cms/content'

function asString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback
}

function hasKey(row: Record<string, unknown>, key: string): boolean {
  return Object.prototype.hasOwnProperty.call(row, key)
}

function asAboutHeroVideoUrl(value: unknown, fallback: string): string {
  const next = asString(value, fallback).trim()
  if (
    !next ||
    next.includes('mUBXO4PbLLw') ||
    next.includes('oi6JtAJocdw') ||
    next.includes('xXt3erMFs8w')
  ) {
    return fallback
  }
  return next
}

/** Replace leftover No Type / NOTYPE labels with the Tzjill default. */
function migrateBrandLabel(value: string, fallback: string): string {
  const normalized = value.trim().toLowerCase().replace(/\s+/g, ' ')
  const compact = normalized.replace(/[\s-]+/g, '')
  if (
    !normalized ||
    compact === 'notype' ||
    compact === 'notypemgmt' ||
    compact === 'notypemanagement' ||
    compact === 'notyp' ||
    compact === 'notypmgmt' ||
    compact === 'notypmanagement'
  ) {
    return fallback
  }
  return value.trim()
}

function migrateContactEmail(email: string, fallback: string): string {
  const normalized = email.trim().toLowerCase()
  if (!normalized || normalized === 'martin@viraal.media') {
    return fallback
  }
  return email.trim()
}

function asNumber(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback
}

function asBoolean(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback
}

function asPublicSiteUrl(value: unknown, fallback: string): string {
  const raw = asString(value, fallback).trim()
  if (!raw) return fallback
  const withProtocol = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`
  try {
    const parsed = new URL(withProtocol)
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return fallback
    parsed.hash = ''
    parsed.search = ''
    const origin = `${parsed.protocol}//${parsed.host}`
    if (isNotypeHost(origin)) return fallback
    const path = parsed.pathname.replace(/\/+$/, '')
    return `${origin}${path === '/' ? '' : path}`
  } catch {
    return fallback
  }
}

function asRosterColumns(value: unknown, fallback: 3 | 4): 3 | 4 {
  if (value === 3 || value === '3') return 3
  if (value === 4 || value === '4') return 4
  return fallback
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  return value.filter((item): item is string => typeof item === 'string')
}

function asContact(
  value: unknown,
  fallback: ContactItem[],
): ContactItem[] {
  if (!Array.isArray(value)) return fallback.map((c) => ({ ...c }))
  const mapped = value
    .map((item) => {
      if (!item || typeof item !== 'object') return null
      const row = item as Record<string, unknown>
      const label = asString(row.label)
      const email = asString(row.email)
      if (!label && !email) return null
      const fallbackEmail =
        fallback.find((c) => c.label.toLowerCase() === label.toLowerCase())
          ?.email ?? fallback[0]?.email ?? ''
      return {
        label: label || 'Bookings',
        email: migrateContactEmail(email, fallbackEmail),
      }
    })
    .filter((item): item is ContactItem => Boolean(item))
  return mapped.length ? mapped : fallback.map((c) => ({ ...c }))
}

function asLegalLinks(
  value: unknown,
  fallback: LegalLink[],
): LegalLink[] {
  if (!Array.isArray(value)) return fallback.map((l) => ({ ...l }))
  const mapped = value
    .map((item) => {
      if (!item || typeof item !== 'object') return null
      const row = item as Record<string, unknown>
      const label = asString(row.label)
      const href = asString(row.href)
      if (!label && !href) return null
      return { label, href }
    })
    .filter((item): item is LegalLink => Boolean(item))
  if (!mapped.length) return fallback.map((l) => ({ ...l }))

  // Ensure Cookies is present when Privacy/Terms already exist.
  const hasCookies = mapped.some((l) => /cookies?/i.test(l.label))
  const cookiesFallback = fallback.find((l) => /cookies?/i.test(l.label))
  if (!hasCookies && cookiesFallback) {
    return [...mapped, { ...cookiesFallback }]
  }
  return mapped
}

function migrateOfficeLines(lines: string[], fallback: string[]): string[] {
  const cleaned = lines.map((line) => line.trim()).filter(Boolean)
  if (!cleaned.length) return [...fallback]

  // Upgrade legacy / incomplete office lines to the current address.
  const legacy =
    cleaned.length === 1 &&
    /^groningen,\s*netherlands$/i.test(cleaned[0])
  const hasOldStreet = cleaned.some((line) => /helsinki\s+street/i.test(line))
  if (legacy || hasOldStreet) return [...fallback]

  return cleaned
}

function asLegal(value: unknown, fallback: LegalInfo): LegalInfo {
  if (!value || typeof value !== 'object') {
    return { ...fallback, addressLines: [...fallback.addressLines] }
  }
  const row = value as Record<string, unknown>
  return {
    company: migrateBrandLabel(
      asString(row.company, fallback.company),
      fallback.company,
    ),
    vat: asString(row.vat, fallback.vat),
    addressLines: migrateOfficeLines(
      asStringArray(row.addressLines),
      fallback.addressLines,
    ),
  }
}

function asFaqItems(value: unknown): FaqItem[] {
  if (!Array.isArray(value)) return []
  return value
    .map((item, index) => {
      if (!item || typeof item !== 'object') return null
      const row = item as Record<string, unknown>
      const question = hideBookingVendor(asString(row.question))
      const answer = hideBookingVendor(asString(row.answer))
      if (!question && !answer) return null
      return {
        id: asString(row.id, `faq-item-${index + 1}`),
        question,
        answer,
        visible: asBoolean(row.visible, true),
      }
    })
    .filter((item): item is FaqItem => Boolean(item))
}

function asFaqCategories(
  value: unknown,
  fallback: FaqCategory[],
): FaqCategory[] {
  if (!Array.isArray(value)) {
    return cloneFaqCategories(fallback)
  }
  if (value.length === 0) {
    return []
  }
  return value
    .map((item, index) => {
      if (!item || typeof item !== 'object') return null
      const row = item as Record<string, unknown>
      return {
        id: asString(row.id, `faq-cat-${index + 1}`),
        title: hideBookingVendor(asString(row.title, `Category ${index + 1}`)),
        visible: asBoolean(row.visible, true),
        items: asFaqItems(row.items),
      }
    })
    .filter((item): item is FaqCategory => Boolean(item))
}

function asMinutes(value: unknown): number | undefined {
  const parsed =
    typeof value === 'number'
      ? value
      : typeof value === 'string' && value.trim()
        ? Number(value.replace(',', '.').replace(/[^\d.]/g, ''))
        : NaN
  if (!Number.isFinite(parsed) || parsed <= 0) return undefined
  return Math.round(parsed)
}

function asMenuItems(value: unknown): ShopMenuItem[] {
  if (!Array.isArray(value)) return []
  return value
    .map((item) => {
      if (!item || typeof item !== 'object') return null
      const row = item as Record<string, unknown>
      const name = asString(row.name)
      const price = asString(row.price)
      if (!name && !price) return null
      const minutes = asMinutes(row.minutes)
      return minutes ? { name, price, minutes } : { name, price }
    })
    .filter((item): item is ShopMenuItem => Boolean(item))
}

function asBookingTreatments(value: unknown): BookingTreatmentSetting[] {
  if (!Array.isArray(value)) return []
  const mapped = value
    .map((item, index) => {
      if (!item || typeof item !== 'object') return null
      const row = item as Record<string, unknown>
      const rawId = row.salonhubTreatmentId
      const salonhubTreatmentId =
        typeof rawId === 'number' && Number.isFinite(rawId)
          ? String(rawId)
          : asString(rawId).trim()
      if (!/^[0-9]+$/.test(salonhubTreatmentId)) return null
      const sort = asNumber(row.sortOrder, index)
      return {
        salonhubTreatmentId,
        label: asString(row.label).trim(),
        sortOrder: Number.isFinite(sort) ? sort : index,
        active: asBoolean(row.active, true),
      }
    })
    .filter((item): item is BookingTreatmentSetting => Boolean(item))
  const seen = new Set<string>()
  return mapped.filter((item) => {
    if (seen.has(item.salonhubTreatmentId)) return false
    seen.add(item.salonhubTreatmentId)
    return true
  })
}

function asShopMenu(
  value: unknown,
  fallback: ShopMenuCategory[],
): ShopMenuCategory[] {
  if (!Array.isArray(value)) return cloneShopMenu(fallback)
  if (value.length === 0) return []
  const mapped = value
    .map((item, index) => {
      if (!item || typeof item !== 'object') return null
      const row = item as Record<string, unknown>
      const groupsRaw = Array.isArray(row.groups) ? row.groups : []
      const groups = groupsRaw
        .map((group) => {
          if (!group || typeof group !== 'object') return null
          const g = group as Record<string, unknown>
          const title = asString(g.title)
          const items = asMenuItems(g.items)
          if (!title && !items.length) return null
          return { title: title || 'Groep', items }
        })
        .filter((group): group is ShopMenuGroup => Boolean(group))
      return {
        id: asString(row.id, `cat-${index + 1}`),
        label: asString(row.label, `Categorie ${index + 1}`),
        groups,
      }
    })
    .filter((item): item is ShopMenuCategory => Boolean(item))
  return mapped.length ? mapped : cloneShopMenu(fallback)
}

function asLookbook(
  value: unknown,
  fallback: LookbookImage[],
): LookbookImage[] {
  if (!Array.isArray(value)) return cloneLookbook(fallback)
  const mapped = value
    .map((item) => {
      if (!item || typeof item !== 'object') return null
      const row = item as Record<string, unknown>
      const src = asString(row.src)
      if (!src) return null
      const tags = Array.isArray(row.tags)
        ? row.tags.filter((tag): tag is string => typeof tag === 'string')
        : []
      return { src, alt: asString(row.alt), tags }
    })
    .filter((item): item is LookbookImage => Boolean(item))
  return mapped
}

function asProducts(
  value: unknown,
  fallback: ShopProduct[],
): ShopProduct[] {
  if (!Array.isArray(value)) return cloneProducts(fallback)
  const mapped = value
    .map((item) => {
      if (!item || typeof item !== 'object') return null
      const row = item as Record<string, unknown>
      const name = asString(row.name)
      if (!name) return null
      return {
        name,
        text: asString(row.text),
        image: asString(row.image),
      }
    })
    .filter((item): item is ShopProduct => Boolean(item))
  return mapped
}

function asCollabs(
  value: unknown,
  fallback: ShopCollab[],
): ShopCollab[] {
  if (!Array.isArray(value)) return cloneCollabs(fallback)
  if (value.length === 0) return []
  const mapped = value
    .map((item, index) => {
      if (!item || typeof item !== 'object') return null
      const row = item as Record<string, unknown>
      const name =
        asString(row.name) || asString(row.title) || asString(row.heading)
      const text = asString(row.text) || asString(row.description)
      const image =
        asString(row.image) || asString(row.poster) || asString(row.photo)
      const hasVideoKey = 'video' in row || 'videoUrl' in row
      const videoFromRow =
        asString(row.video) || asString(row.videoUrl)
      const video = hasVideoKey
        ? videoFromRow
        : videoFromRow || seedVideoForName(name, fallback)
      if (!name && !text && !image && !video) return null
      return {
        name: name || `Collab ${index + 1}`,
        year: asString(row.year),
        text,
        image,
        ...(video ? { video } : {}),
      }
    })
    .filter((item): item is ShopCollab => Boolean(item))
    .filter((item) => !isLeftoverEventsPlaceholder(item))
  return mapped
}

/** Drop the old third seed row so the public carousel stays at the two shop collabs. */
function isLeftoverEventsPlaceholder(item: ShopCollab): boolean {
  return (
    item.name.trim().toLowerCase() === 'events' &&
    item.text.includes('Avonden in de zaak, shoots en lokale collabs')
  )
}

function seedVideoForName(name: string, fallback: ShopCollab[]): string {
  const key = name.trim().toLowerCase()
  if (!key) return ''
  return fallback.find((item) => item.name.trim().toLowerCase() === key)?.video ?? ''
}

function asNavLinks(value: unknown, fallback: SiteNavLink[]): SiteNavLink[] {
  if (!Array.isArray(value)) return fallback.map((link) => ({ ...link }))
  const mapped = value
    .map((item) => {
      if (!item || typeof item !== 'object') return null
      const row = item as Record<string, unknown>
      const to = asString(row.to) || asString(row.href)
      const label = asString(row.label)
      if (!label || !to) return null
      const desktopRaw = asString(row.desktop)
      const desktop: SiteNavLink['desktop'] =
        desktopRaw === 'left' || desktopRaw === 'right' || desktopRaw === 'none'
          ? desktopRaw
          : 'none'
      const footerRaw = asString(row.footerSection)
      const footerSection: SiteNavLink['footerSection'] =
        footerRaw === 'main' || footerRaw === 'studio' ? footerRaw : 'main'
      return {
        label,
        to,
        visible: asBoolean(row.visible, true),
        desktop,
        footerSection,
      }
    })
    .filter((item): item is SiteNavLink => Boolean(item))
  return mapped.length ? mapped : fallback.map((link) => ({ ...link }))
}

function asTreatments(
  value: unknown,
  fallback: HomeTreatment[],
): HomeTreatment[] {
  if (!Array.isArray(value)) return cloneTreatments(fallback)
  if (value.length === 0) return []
  const mapped = value
    .map((item) => {
      if (!item || typeof item !== 'object') return null
      const row = item as Record<string, unknown>
      const title = asString(row.title)
      if (!title) return null
      return {
        title,
        text: asString(row.text),
        image: asString(row.image),
      }
    })
    .filter((item): item is HomeTreatment => Boolean(item))
  return mapped
}

/** Merge partial/jsonb site content with shipped defaults. */
export function normalizeSiteContent(raw: unknown): SiteContent {
  const defaults = createDefaultSiteContent()
  if (!raw || typeof raw !== 'object') {
    return {
      ...defaults,
      contact: defaults.contact.map((c) => ({ ...c })),
      legal: {
        ...defaults.legal,
        addressLines: [...defaults.legal.addressLines],
      },
      about: [...defaults.about],
      aboutImages: [...defaults.aboutImages],
      aboutHeroVideoUrl: defaults.aboutHeroVideoUrl,
      legalLinks: defaults.legalLinks.map((l) => ({ ...l })),
      faqCategories: cloneFaqCategories(defaults.faqCategories),
      shopMenu: cloneShopMenu(defaults.shopMenu),
      lookbookImages: cloneLookbook(defaults.lookbookImages),
      products: cloneProducts(defaults.products),
      collabs: cloneCollabs(defaults.collabs),
      treatments: cloneTreatments(defaults.treatments),
    }
  }

  const row = raw as Record<string, unknown>
  const contact = asContact(row.contact, defaults.contact)
  const legalLinks = asLegalLinks(row.legalLinks, defaults.legalLinks)
  const about = asStringArray(row.about).map(hideBookingVendor)
  const aboutImages = asStringArray(row.aboutImages)
  const copyrightRaw = asString(row.copyrightText, defaults.copyrightText)
  const copyrightLooksLegacy =
    /no\s*type(\s+mgmt|\s+management)?/i.test(copyrightRaw)
  const faqTitle = hideBookingVendor(asString(row.faqTitle, defaults.faqTitle))
  const faqIntro = hideBookingVendor(asString(row.faqIntro, defaults.faqIntro))
  const faqCategories = asFaqCategories(
    row.faqCategories,
    defaults.faqCategories,
  )
  const leftoverFaq = isLeftoverPromoterFaq({
    title: faqTitle,
    intro: faqIntro,
    categories: faqCategories,
  })

  return {
    texts: row.texts && typeof row.texts === 'object' && !Array.isArray(row.texts) ? Object.fromEntries(Object.entries(row.texts).filter((entry): entry is [string, string] => typeof entry[1] === 'string').map(([key, text]) => [key, hideBookingVendor(text)])) : {},
    reviews: Array.isArray(row.reviews)
      ? row.reviews
          .filter((v): v is Record<string, unknown> => !!v && typeof v === 'object')
          .map((v) => {
            const rawStars = v.stars
            const stars =
              typeof rawStars === 'number' && Number.isFinite(rawStars)
                ? Math.min(5, Math.max(1, Math.round(rawStars)))
                : 5
            const source = asString(v.source ?? v.bron, '')
            return {
              name: asString(v.name),
              role: asString(v.role),
              quote: asString(v.quote),
              image: asString(v.image),
              video: asString(v.video),
              stars,
              source,
            }
          })
      : defaults.reviews,
    reviewsTitle: asString(row.reviewsTitle, defaults.reviewsTitle),
    reviewsIntro: asString(row.reviewsIntro, defaults.reviewsIntro),
    reviewsVisible: asBoolean(row.reviewsVisible, true),
    name: migrateBrandLabel(asString(row.name, defaults.name), defaults.name),
    fullName: migrateBrandLabel(
      asString(row.fullName, defaults.fullName),
      defaults.fullName,
    ),
    tagline: asString(row.tagline, defaults.tagline),
    homeHeroTitle: asString(row.homeHeroTitle, defaults.homeHeroTitle),
    homeHeroSubtitle: asString(row.homeHeroSubtitle, defaults.homeHeroSubtitle),
    openingHours: defaults.openingHours.map((fallback) => {
      const entry = Array.isArray(row.openingHours) ? row.openingHours.find((item) => item && typeof item === 'object' && item.day === fallback.day) : null
      return { day: fallback.day, time: entry && typeof entry.time === 'string' ? entry.time : fallback.time }
    }),
    homeHeroVisible: asBoolean(row.homeHeroVisible, defaults.homeHeroVisible),
    homeHeroImageUrl: asString(row.homeHeroImageUrl, defaults.homeHeroImageUrl),
    homeHeroVideoUrl: asString(row.homeHeroVideoUrl, defaults.homeHeroVideoUrl),
    instagram: hasKey(row, 'instagram')
      ? asString(row.instagram)
      : defaults.instagram,
    year: asNumber(row.year, defaults.year),
    contactFormVisible: asBoolean(row.contactFormVisible, true),
    newsletterVisible: asBoolean(row.newsletterVisible, true),
    promoSignupVisible: asBoolean(row.promoSignupVisible, true),
    contactIntro: asString(row.contactIntro, defaults.contactIntro),
    contactHeroImageUrl: hasKey(row, 'contactHeroImageUrl')
      ? asString(row.contactHeroImageUrl)
      : defaults.contactHeroImageUrl,
    contact,
    legal: asLegal(row.legal, defaults.legal),
    about: hasKey(row, 'about') ? about : [...defaults.about],
    aboutTitle: asString(row.aboutTitle, defaults.aboutTitle),
    aboutImages: hasKey(row, 'aboutImages')
      ? aboutImages
      : [...defaults.aboutImages],
    aboutHeroVideoUrl: asAboutHeroVideoUrl(
      row.aboutHeroVideoUrl,
      defaults.aboutHeroVideoUrl,
    ),
    photoCredits: asString(row.photoCredits, defaults.photoCredits),
    legalLinks,
    logoUrl: asString(row.logoUrl, defaults.logoUrl),
    copyrightText: copyrightLooksLegacy ? '' : copyrightRaw,
    teamVisible: asBoolean(row.teamVisible, defaults.teamVisible),
    rosterDesktopColumns: asRosterColumns(
      row.rosterDesktopColumns,
      defaults.rosterDesktopColumns,
    ),
    rosterGlowPreset: normalizeRosterGlowPreset(
      row.rosterGlowPreset,
      defaults.rosterGlowPreset,
    ),
    rosterGlowSecondary: normalizeRosterGlowPreset(
      row.rosterGlowSecondary,
      defaults.rosterGlowSecondary,
    ),
    rosterGlowCustom: asString(row.rosterGlowCustom, defaults.rosterGlowCustom),
    rosterGlowCustomSecondary: asString(
      row.rosterGlowCustomSecondary,
      defaults.rosterGlowCustomSecondary,
    ),
    bookingTitle: hideBookingVendor(asString(row.bookingTitle, defaults.bookingTitle)),
    bookingIntro: hideBookingVendor(asString(row.bookingIntro, defaults.bookingIntro)),
    bookingVisible: asBoolean(row.bookingVisible, defaults.bookingVisible),
    bookingTreatments: asBookingTreatments(row.bookingTreatments),
    phoneNumber: hasKey(row, 'phoneNumber')
      ? asString(row.phoneNumber)
      : defaults.phoneNumber,
    whatsappNumber: hasKey(row, 'whatsappNumber')
      ? asString(row.whatsappNumber)
      : defaults.whatsappNumber,
    faqTitle: leftoverFaq ? defaults.faqTitle : faqTitle,
    faqIntro: leftoverFaq ? defaults.faqIntro : faqIntro,
    faqVisible: asBoolean(row.faqVisible, defaults.faqVisible),
    faqCategories: leftoverFaq
      ? cloneFaqCategories(defaults.faqCategories)
      : hasKey(row, 'faqCategories')
        ? asFaqCategories(row.faqCategories, defaults.faqCategories)
        : cloneFaqCategories(defaults.faqCategories),
    publicSiteUrl: asPublicSiteUrl(
      row.publicSiteUrl,
      defaults.publicSiteUrl,
    ),
    metaDescription: asString(row.metaDescription, defaults.metaDescription),
    searchIndexing: asBoolean(row.searchIndexing, defaults.searchIndexing),
    shopMenu: hasKey(row, 'shopMenu')
      ? asShopMenu(row.shopMenu, defaults.shopMenu)
      : cloneShopMenu(defaults.shopMenu),
    lookbookImages: asLookbook(row.lookbookImages, defaults.lookbookImages),
    products: asProducts(row.products, defaults.products),
    productsEnabled: defaults.productsEnabled,
    collabs: hasKey(row, 'collabs')
      ? asCollabs(row.collabs, defaults.collabs)
      : cloneCollabs(defaults.collabs),
    welcomeKicker: asString(row.welcomeKicker, defaults.welcomeKicker),
    welcomeTitle: asString(row.welcomeTitle, defaults.welcomeTitle),
    welcomeText: asString(row.welcomeText, defaults.welcomeText),
    welcomeImageUrl: asString(row.welcomeImageUrl, defaults.welcomeImageUrl),
    treatmentsKicker: asString(row.treatmentsKicker, defaults.treatmentsKicker),
    treatmentsTitle: asString(row.treatmentsTitle, defaults.treatmentsTitle),
    treatmentsIntro: asString(row.treatmentsIntro, defaults.treatmentsIntro),
    treatments: hasKey(row, 'treatments')
      ? asTreatments(row.treatments, defaults.treatments)
      : cloneTreatments(defaults.treatments),
    navLinks: hasKey(row, 'navLinks')
      ? asNavLinks(row.navLinks, defaults.navLinks ?? defaultNavLinks())
      : (defaults.navLinks ?? defaultNavLinks()).map((link) => ({ ...link })),
  }
}

export function siteContentToJson(site: SiteContent): Json {
  return site as unknown as Json
}
