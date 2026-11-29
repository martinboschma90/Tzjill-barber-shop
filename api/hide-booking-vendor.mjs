/** Visitors never see the agenda vendor. CMS booking tools may still name it. */
export function hideBookingVendor(value) {
  if (!value || !/salonhub/i.test(value)) return value
  const trimmed = value.trim()
  if (/^https?:\/\//i.test(trimmed) || /(?:^|\/\/)[\w.-]*salonhub\.nl/i.test(trimmed) || /\/api\/salonhub/i.test(trimmed)) {
    return value
  }
  return value
    .replace(/online\s+via\s+Salonhub/gi, 'online')
    .replace(/via\s+Salonhub/gi, 'online')
    .replace(/in\s+Salonhub/gi, 'online')
    .replace(/vraagt\s+Salonhub\s+om/gi, 'vragen we om')
    .replace(/,\s*Salonhub voor afspraken/gi, '')
    .replace(/Salonhub voor afspraken en\s+/gi, '')
    .replace(/\s+en Salonhub/gi, '')
    .replace(/naar Instagram en Salonhub/gi, 'naar Instagram')
    .replace(/\bSalonhub\b/gi, 'de salon')
    .replace(/\s{2,}/g, ' ')
    .trim()
}

export function hideVendorInPublicSite(site) {
  if (!site || typeof site !== 'object') return site
  return hideInValue(site)
}

function hideInValue(value) {
  if (typeof value === 'string') return hideBookingVendor(value)
  if (Array.isArray(value)) return value.map(hideInValue)
  if (value && typeof value === 'object') {
    const out = {}
    for (const [key, nested] of Object.entries(value)) {
      out[key] = key === 'salonhubTreatmentId' ? nested : hideInValue(nested)
    }
    return out
  }
  return value
}
