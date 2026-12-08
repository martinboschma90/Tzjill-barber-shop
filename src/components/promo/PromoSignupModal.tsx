import { popupDefaults } from '@/cms/popupDefaults'
import { useCms } from '@/cms/CmsContext'
import { useModalFocus } from '@/lib/useModalFocus'
import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { useLocation } from 'react-router-dom'
import { Check, Spinner } from '@/components/ui/StatusIcon'
import {
  isNlMobile,
  isValidPromoEmail,
  markPromoSeen,
  promoAlreadySeen,
  submitPromoSignup,
} from '@/lib/promoSignup'

const OPEN_DELAY_MS = 45_000
const OPEN_SCROLL_RATIO = 0.75

const fieldClass =
  'mt-2 w-full rounded-full border border-white/20 bg-white/5 px-5 py-3 type-body text-white outline-none placeholder:text-white/55 transition-colors focus:border-white'

export function PromoSignupModal({ preview = false }: { preview?: boolean }) {
  const titleId = useId()
  const { content } = useCms()
  const copy = (key: keyof typeof popupDefaults) => content.site.texts[key] ?? popupDefaults[key]
  const submitting = useRef(false)
  const [open, setOpen] = useState(preview)
  const modal = useModalFocus(open && content.site.promoSignupVisible !== false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)

  useEffect(() => {
    const preload = new Image()
    preload.src = copy('popup.image')
  }, [])

  const { pathname } = useLocation()
  /** Never interrupt someone who is booking or reading the legal pages. */
  const quietRoute = /^\/(booking|privacy|cookies)/.test(pathname)

  useEffect(() => {
    if (preview || quietRoute || promoAlreadySeen()) return
    let opened = false
    const open = () => {
      if (opened || promoAlreadySeen()) return
      opened = true
      setOpen(true)
    }
    const id = window.setTimeout(open, OPEN_DELAY_MS)
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      if (max > 0 && window.scrollY / max >= OPEN_SCROLL_RATIO) open()
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.clearTimeout(id)
      window.removeEventListener('scroll', onScroll)
    }
  }, [preview, quietRoute])

  useEffect(() => {
    if (!open || content.site.promoSignupVisible === false) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') dismiss('dismissed')
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [open, content.site.promoSignupVisible])

  function dismiss(state: 'dismissed' | 'submitted') {
    if (!preview) markPromoSeen(state)
    setOpen(false)
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    if (preview || submitting.current) return
    const nextName = name.trim()
    const nextEmail = email.trim()
    const nextPhone = phone.trim()
    if (nextName.length < 2) {
      setError('Vul je naam in.')
      return
    }
    if (!isValidPromoEmail(nextEmail)) {
      setError('Vul een geldig e-mailadres in.')
      return
    }
    if (nextPhone && !isNlMobile(nextPhone)) {
      setError('Vul een geldig 06-nummer in, of laat het veld leeg.')
      return
    }
    setError('')
    submitting.current = true
    setSending(true)
    const result = await submitPromoSignup({
      name: nextName,
      email: nextEmail,
      phone: nextPhone,
    })
    submitting.current = false
    setSending(false)
    if (!result.ok) {
      setError(result.error)
      return
    }
    setSent(true)
    markPromoSeen('submitted')
  }

  if (!open || content.site.promoSignupVisible === false) return null

  return (
    <div className="fixed inset-0 z-[85] flex items-end justify-center sm:items-center sm:p-6">
      <button
        type="button"
        aria-label="Sluiten"
        className="absolute inset-0 bg-[#1c1b19]/88 backdrop-blur-sm"
        onClick={() => dismiss('dismissed')}
      />
      <div
        ref={modal}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative z-[1] flex max-h-[min(92svh,880px)] w-full max-w-none flex-col overflow-hidden rounded-t-2xl border border-white/12 bg-[#141210] text-white shadow-[0_24px_80px_rgba(0,0,0,0.45)] max-sm:rounded-b-none sm:max-w-[44rem] sm:flex-row sm:rounded-[2rem]"
      >
        <div className="relative hidden shrink-0 overflow-hidden bg-black sm:block sm:h-auto sm:w-[46%]">
          <img
            src={copy('popup.image')}
            alt="10 jaar Tzjill, 2016–2026"
            width={1080}
            height={1356}
            className="h-full w-full object-cover object-[center_42%]"
            decoding="async"
            fetchPriority="high"
          />
        </div>

        <div className="relative flex min-h-0 flex-1 flex-col overflow-y-auto px-5 py-5 sm:px-8 sm:py-8">
          <button
            type="button"
            onClick={() => dismiss('dismissed')}
            className="type-ui absolute right-3 top-3 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/20 text-white/70 transition-colors hover:border-white hover:bg-white hover:text-[#2c241c] sm:right-5 sm:top-5"
            aria-label="Popup sluiten"
          >
            ×
          </button>

          <p className="type-label mt-1 inline-flex items-center gap-2 pr-12 text-white/70">
            <span className="h-1.5 w-1.5 rounded-full bg-white" aria-hidden />
            {copy('popup.label')}
          </p>
          <h2
            id={titleId}
            className="type-headline mt-2.5 text-[1.65rem] leading-[0.95] sm:text-[2rem]"
          >
            <span className="whitespace-pre-line">{copy('popup.title')}</span>
          </h2>
          <p className="type-lead mt-3 text-[0.92rem] text-white/55">
            {copy('popup.intro')}
          </p>

          {sent ? (
            <p className="type-lead mt-8 inline-flex items-center gap-2 text-white/75">
              <Check />
              {copy('popup.success')}
            </p>
          ) : (
            <form onSubmit={onSubmit} className="mt-5 flex flex-col gap-3 sm:mt-6 sm:gap-3.5">
              <label className="block">
                <span className="type-label text-white/65">Naam</span>
                <input
                  required
                  name="name"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={fieldClass}
                />
              </label>
              <label className="block">
                <span className="type-label text-white/65">E-mail</span>
                <input
                  required
                  type="email"
                  name="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={fieldClass}
                />
              </label>
              <label className="block">
                <span className="type-label text-white/65">06 (optioneel)</span>
                <input
                  type="tel"
                  name="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  pattern="(\+31|0)\s*6[\s-]*(\d[\s-]*){8}"
                  title="Vul een 06-nummer in, of laat het veld leeg"
                  placeholder="06 12 34 56 78"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className={fieldClass}
                />
              </label>
              {error ? (
                <p className="type-body text-[0.85rem] text-white" role="alert">
                  {error}
                </p>
              ) : null}
              <button
                type="submit"
                disabled={sending}
                className="type-ui mt-1 inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-white bg-white px-6 py-3 text-[#2c241c] transition-[color,background-color] duration-[320ms] hover:bg-transparent hover:text-white disabled:pointer-events-none disabled:opacity-60"
              >
                {sending ? <Spinner /> : null}
                {sending ? 'Versturen' : copy('popup.button')}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
