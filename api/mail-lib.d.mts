export function sendMail(input: {
  subject: string
  text: string
  replyTo: string
  idempotencyKey?: string
  to?: string
}): Promise<{ ok: true } | { ok: false; error: string }>
