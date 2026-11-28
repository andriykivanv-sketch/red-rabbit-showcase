"use client"

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useAuth } from './AuthProvider'
import { LangSwitcher } from './LangSwitcher'
import { useLang } from './LangProvider'
import { IconHome, IconTarget, IconPlus, IconRecord, IconChart } from './Icons'

const iconMap: Record<string, React.FC<{ size?: 'sm' | 'md' }>> = {
  '/dashboard': IconHome,
  '/sessions': IconTarget,
  '/sessions/new': IconPlus,
  '/sessions/remote': IconRecord,
  '/sessions/video': IconChart,
}

export function NavBar() {
  const pathname = usePathname()
  const router = useRouter()
  const { user, signOut } = useAuth()
  const { t } = useLang()

  if (pathname === '/' || pathname === '/about' || pathname === '/welcome') {
    return null
  }

  const links = [
    { href: '/dashboard', label: t('nav_home') },
    { href: '/sessions', label: t('nav_sessions') },
    { href: '/sessions/new', label: t('nav_new_session') },
    { href: '/sessions/remote', label: t('nav_remote_session') },
    { href: '/sessions/video', label: t('nav_video') },
  ]

  return (
    <header className="app-nav sticky top-0 z-40 border-b border-border backdrop-blur-xl bg-bg/80">
      {/* no overflow-hidden here — it clips the LangSwitcher dropdown */}
      <div className="mx-auto flex max-w-7xl items-center justify-between px-3 sm:px-6 py-2 sm:py-3 gap-2">
        {/* Logo — hidden text on mobile */}
        <Link href="/dashboard" className="flex items-center gap-2 group shrink-0">
          <div className="h-8 w-8 sm:h-9 sm:w-9 rounded-xl overflow-hidden group-hover:ring-2 ring-accent/30 transition-all">
            <img src="/logo-red-rabbit.jpg" alt="Red Rabbit" className="h-full w-full object-cover" />
          </div>
          <span className="text-base sm:text-lg font-bold tracking-tight hidden sm:inline">
            Red <span className="text-gradient">Rabbit</span>
          </span>
        </Link>

        {/* Nav links — icon-only on mobile */}
        <nav className="flex items-center gap-0.5 sm:gap-1">
          {(() => {
            // Pick the single best (longest) matching link so a parent route
            // (/sessions) doesn't also light up on a child route (/sessions/new).
            const activeHref = links
              .map((l) => l.href)
              .filter((h) => pathname === h || pathname.startsWith(h + '/'))
              .sort((a, b) => b.length - a.length)[0]
            return links.map((link) => {
            const active = link.href === activeHref
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-1.5 rounded-xl px-2.5 sm:px-4 py-2 sm:py-2.5 text-sm font-medium transition-all duration-200 ${
                  active
                    ? 'bg-accent/15 text-accent-light border border-accent/20'
                    : 'text-muted hover:text-text hover:bg-bg-card'
                }`}
              >
                {(() => { const Icon = iconMap[link.href]; return Icon ? <Icon size="sm" /> : null })()}
                <span className="hidden md:inline">{link.label}</span>
              </Link>
            )
          })
          })()}
        </nav>

        {/* Right side — compact on mobile */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          <LangSwitcher compact />
          {user && (
            <Link href="/profile" className="text-xs text-muted hover:text-text transition-colors hidden lg:inline truncate max-w-[120px]">
              {user.email}
            </Link>
          )}
          <button
            onClick={async () => { await signOut(); router.push('/') }}
            className="rounded-lg border border-border bg-bg-card hover:bg-bg-card-hover px-2 sm:px-3 py-1.5 text-xs text-muted hover:text-text transition-all whitespace-nowrap"
          >
            <span className="hidden sm:inline">{t('nav_sign_out')}</span>
            <span className="sm:hidden">✕</span>
          </button>
        </div>
      </div>
    </header>
  )
}
