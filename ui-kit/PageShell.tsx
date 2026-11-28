import { ReactNode } from 'react'

interface PageShellProps {
  title: string
  subtitle?: string
  eyebrow?: string
  description?: string
  actions?: ReactNode
  children: ReactNode
}

export function PageShell({ title, subtitle, eyebrow, description, actions, children }: PageShellProps) {
  return (
    <main className="min-h-screen px-6 py-8">
      <div className="mx-auto max-w-7xl space-y-8">
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            {eyebrow && (
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-accent-light/60">{eyebrow}</p>
            )}
            <h1 className="text-3xl font-bold tracking-tight md:text-4xl">{title}</h1>
            {subtitle && <p className="mt-1 text-lg text-accent-light">{subtitle}</p>}
            {description && <p className="mt-2 max-w-2xl text-muted">{description}</p>}
          </div>
          {actions && <div className="flex items-center gap-3">{actions}</div>}
        </div>

        {/* Content */}
        <div className="space-y-6">{children}</div>
      </div>
    </main>
  )
}
