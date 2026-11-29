import { useState } from 'react'
import { MAPS_DIRECTIONS_URL, MAPS_EMBED_URL } from '@/data/site'
import { buttonClass } from '@/components/ui/buttonStyles'

export function LocationMap() {
  const [loaded, setLoaded] = useState(false)

  return (
    <div>
      <div className="overflow-hidden rounded-[1.25rem] bg-black">
        {loaded ? (
          <iframe
            title="Tzjill Barber & Lounge op de kaart"
            src={MAPS_EMBED_URL}
            className="h-40 w-full border-0 grayscale-[20%] contrast-[1.05] sm:h-44"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        ) : (
          <div className="flex h-40 flex-col items-start justify-center gap-3 px-5 sm:h-44">
            <p className="type-body max-w-xs text-white/55">
              De kaart maakt pas verbinding met Google als je die zelf laadt.
            </p>
            <button
              type="button"
              onClick={() => setLoaded(true)}
              className={buttonClass({ variant: 'ghost', surface: 'dark', className: 'px-5 py-2.5' })}
            >
              Kaart laden
            </button>
          </div>
        )}
      </div>
      <a
        href={MAPS_DIRECTIONS_URL}
        target="_blank"
        rel="noreferrer"
        className="type-ui mt-3 inline-block text-white/65 hover:text-white"
      >
        Route →
      </a>
    </div>
  )
}
