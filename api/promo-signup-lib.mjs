import { sendBookingEmail } from './booking-request-lib.mjs'

export function isValidPromoEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || '').trim())
}

export function isNlMobile(value) {
  const digits = String(value || '').replace(/\D/g, '')
  if (/^06\d{8}$/.test(digits)) return true
  if (/^316\d{8}$/.test(digits)) return true
  return false
}

export function normalizeNlMobile(value) {
  const digits = String(value || '').replace(/\D/g, '')
  if (digits.startsWith('316') && digits.length === 11) {
    return `0${digits.slice(2)}`
  }
  return digits
}

export function isValidPromoPayload(payload) {
  if (!payload || typeof payload !== 'object') return false
  const name = String(payload.name || '').trim()
  const email = String(payload.email || '').trim()
  const phone = String(payload.phone || '').trim()
  if (name.length < 2 || name.length > 80) return false
  if (!isValidPromoEmail(email) || email.length > 200) return false
  if (phone && !isNlMobile(phone)) return false
  return true
}

export function formatPromoEmail({ name, email, phone }) {
  const mobile = phone ? normalizeNlMobile(phone) : '—'
  return {
    subject: `10 jaar Tzjill — aanmelding: ${name}`,
    text: [
      'NIEUWE AANMELDING — 10 jaar Tzjill (2016–2026)',
      '',
      `Naam: ${name}`,
      `E-mail: ${email}`,
      `06: ${mobile}`,
      '',
      'Bron: site popup jubileumactie.',
    ].join('\n'),
    replyTo: email,
  }
}

export async function sendPromoSignupEmail(payload) {
  const name = String(payload.name || '').trim()
  const email = String(payload.email || '').trim()
  const phone = String(payload.phone || '').trim()
  const { subject, text, replyTo } = formatPromoEmail({ name, email, phone })
  const to =
    process.env.PROMO_TO_EMAIL ||
    process.env.BOOKING_TO_EMAIL ||
    'info@tzjill.nl'
  return sendBookingEmail({ subject, text, replyTo, to })
}
