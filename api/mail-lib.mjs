const DEFAULT_INBOX = 'info@tzjill.nl'

function publicEmailError(status, detail) {
  const text = String(detail || '')
  if (
    status === 403 &&
    /verify a domain|own email address|testing emails/i.test(text)
  ) {
    return 'Email is not live yet. Verify tzjill.nl in Resend, then set BOOKING_FROM_EMAIL to an address on that domain.'
  }
  return 'Could not send your request. Please try again.'
}

export async function sendMail({ subject, text, replyTo, to, idempotencyKey }) {
  const inbox = String(
    to || process.env.BOOKING_TO_EMAIL || DEFAULT_INBOX,
  ).trim()
  const cc = String(replyTo || '').trim()
  const copy =
    cc && cc.toLowerCase() !== inbox.toLowerCase() ? [cc] : []

  const resendKey = process.env.RESEND_API_KEY
  if (resendKey) {
    const from =
      process.env.BOOKING_FROM_EMAIL ||
      'Tzjill <info@tzjill.nl>'
    const body = {
      from,
      to: [inbox],
      subject,
      text,
    }
    if (copy.length) body.cc = copy
    if (cc) body.reply_to = cc

    let response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        ...(idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {}),
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    })
    if (!response.ok && copy.length) {
      delete body.cc
      response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      })
      if (response.ok) {
        await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${resendKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from,
            to: copy,
            subject: `Copy: ${subject}`,
            text: `Dit is een kopie van het bericht aan Tzjill Barber & Lounge.\n\n${text}`,
          }),
        }).catch(() => null)
      }
    }
    if (!response.ok) {
      const detail = await response.text().catch(() => '')
      console.warn('[mail]', response.status, detail)
      return {
        ok: false,
        error: publicEmailError(response.status, detail),
      }
    }
    return { ok: true }
  }

  const form = {
    _subject: subject,
    _template: 'table',
    _captcha: 'false',
    _replyto: cc || inbox,
    message: text,
    from_name: 'Tzjill Barber & Lounge',
  }
  if (copy.length) form._cc = copy[0]

  const response = await fetch(
    `https://formsubmit.co/ajax/${encodeURIComponent(inbox)}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(form),
    },
  )
  const payload = await response.json().catch(() => null)
  const success =
    response.ok &&
    payload &&
    payload.success !== false &&
    payload.success !== 'false'
  if (!success) {
    return {
      ok: false,
      error:
        payload?.message ||
        'Could not deliver booking email. Add RESEND_API_KEY for inbox delivery.',
    }
  }
  return { ok: true }
}
