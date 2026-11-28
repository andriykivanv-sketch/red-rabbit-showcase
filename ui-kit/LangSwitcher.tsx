'use client'

import { useState, useRef, useEffect } from 'react'
import { useLang } from './LangProvider'
import type { Lang } from '../lib/i18n'

const options: { lang: Lang; flag: string; label: string }[] = [
  { lang: 'uk', flag: '🇺🇦', label: 'Українська' },
  { lang: 'en', flag: '🇬🇧', label: 'English' },
  { lang: 'ru', flag: '🇷🇺', label: 'Русский' },
]

export function LangSwitcher({ compact = false }: { compact?: boolean }) {
  const { lang, setLang } = useLang()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const current = options.find(o => o.lang === lang) || options[0]

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 rounded-lg border border-border bg-bg-card hover:bg-bg-card-hover px-2.5 py-1.5 text-xs font-medium transition-all"
      >
        <span>{current.flag}</span>
        <span>{compact ? current.lang.toUpperCase() : current.label}</span>
        <span className="text-muted text-[10px]">▼</span>
      </button>
      {open && (
        // solid bg — the bg-bg-card token is 4% white and unreadable as a floating layer
        <div className="absolute right-0 top-full mt-1 z-50 min-w-[160px] rounded-xl border border-border bg-[#0a0a0c]/95 backdrop-blur-xl shadow-2xl overflow-hidden">
          {options.map(o => (
            <button
              key={o.lang}
              onClick={() => { setLang(o.lang); setOpen(false) }}
              className={`flex w-full items-center gap-2 px-3 py-2.5 text-sm transition-all ${
                lang === o.lang ? 'bg-accent/10 text-accent-light' : 'text-muted hover:bg-bg-card-hover hover:text-text'
              }`}
            >
              <span>{o.flag}</span>
              <span>{o.label}</span>
              {lang === o.lang && <span className="ml-auto text-accent">✓</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
