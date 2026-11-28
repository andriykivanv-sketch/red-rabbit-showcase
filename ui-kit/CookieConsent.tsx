'use client'

import { useState, useEffect } from 'react'
import { useLang } from './LangProvider'

export function CookieConsent() {
  const [show, setShow] = useState(false)
  const { lang } = useLang()

  useEffect(() => {
    const accepted = localStorage.getItem('rr-cookies-accepted')
    if (!accepted) setShow(true)
  }, [])

  if (!show) return null

  const text = {
    uk: 'Ми використовуємо cookies для покращення вашого досвіду. Продовжуючи, ви погоджуєтесь з нашою',
    en: 'We use cookies to improve your experience. By continuing, you agree to our',
    ru: 'Мы используем cookies для улучшения вашего опыта. Продолжая, вы соглашаетесь с нашей',
  }
  const policy = { uk: 'Політикою cookies', en: 'Cookie Policy', ru: 'Политикой cookies' }
  const accept = { uk: 'Прийняти', en: 'Accept', ru: 'Принять' }
  const decline = { uk: 'Відхилити', en: 'Decline', ru: 'Отклонить' }

  return (
    <div className="pointer-events-none fixed bottom-0 left-0 right-0 z-50 p-3">
      <div className="pointer-events-auto mx-auto max-w-2xl rounded-xl border border-red-900/40 bg-black/85 backdrop-blur-md px-4 py-3 shadow-[0_8px_30px_rgba(0,0,0,0.6)]">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
          <p className="flex-1 text-xs leading-relaxed text-white/55">
            {text[lang]}{' '}
            <a href="/privacy" className="text-red-400/90 underline decoration-red-900/60 hover:text-red-300">
              {policy[lang]}
            </a>.
          </p>
          <div className="flex gap-2 shrink-0">
            <button
              onClick={() => { localStorage.setItem('rr-cookies-accepted', 'false'); setShow(false) }}
              className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] font-medium text-white/55 transition hover:text-white/80"
            >
              {decline[lang]}
            </button>
            <button
              onClick={() => { localStorage.setItem('rr-cookies-accepted', 'true'); setShow(false) }}
              className="rounded-lg bg-red-700 px-3 py-1.5 text-[11px] font-semibold text-white transition hover:bg-red-600"
            >
              {accept[lang]}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
