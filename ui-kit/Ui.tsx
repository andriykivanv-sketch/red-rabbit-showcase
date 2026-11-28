import { ReactNode } from 'react'

export function Panel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <section className={`glass rounded-3xl p-6 ${className}`}>
      {children}
    </section>
  )
}

export function MetricCard({ label, value, icon, trend }: { label: string; value: string; icon?: string | React.ReactNode; trend?: 'up' | 'down' | 'neutral' }) {
  const trendColor = trend === 'up' ? 'text-danger' : trend === 'down' ? 'text-success' : 'text-muted'
  return (
    <article className="glass glass-hover card-hover rounded-2xl p-5 transition-all duration-200 cursor-default group">
      <div className="flex items-center justify-between">
        <span className="text-sm text-muted">{label}</span>
        {icon && (typeof icon === 'string' ? <span className="text-lg opacity-60 group-hover:opacity-100 transition-opacity">{icon}</span> : <div className="opacity-80 group-hover:opacity-100 transition-opacity">{icon}</div>)}
      </div>
      <div className="mt-3 text-3xl font-bold tracking-tight">{value}</div>
      {trend && (
        <div className={`mt-2 text-xs ${trendColor}`}>
          {trend === 'up' ? '↑' : trend === 'down' ? '↓' : '→'} з минулого тижня
        </div>
      )}
    </article>
  )
}

export function PrimaryButton({ href, children, onClick, type, disabled, size = 'md' }: { 
  href?: string; children: ReactNode; onClick?: () => void; type?: 'button' | 'submit'; disabled?: boolean; size?: 'sm' | 'md' | 'lg' 
}) {
  const sizeClasses = size === 'sm' ? 'px-3 py-2 text-xs' : size === 'lg' ? 'px-8 py-4 text-base' : 'px-5 py-3 text-sm'
  const cls = `inline-flex items-center justify-center gap-2 rounded-xl bg-accent hover:bg-accent-dark font-semibold text-white transition-all duration-200 shadow-lg shadow-accent/20 hover:shadow-accent/30 disabled:opacity-50 disabled:cursor-not-allowed btn-press btn-glow ${sizeClasses}`
  
  if (href) return <a href={href} className={cls}>{children}</a>
  return <button type={type || 'button'} onClick={onClick} disabled={disabled} className={cls}>{children}</button>
}

export function SecondaryButton({ href, children, onClick }: { href?: string; children: ReactNode; onClick?: () => void }) {
  const cls = 'inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-bg-card hover:bg-bg-card-hover px-5 py-3 text-sm font-medium text-text transition-all duration-200 btn-press'
  if (href) return <a href={href} className={cls}>{children}</a>
  return <button type="button" onClick={onClick} className={cls}>{children}</button>
}

export function Badge({ children, variant = 'default' }: { children: ReactNode; variant?: 'default' | 'danger' | 'success' | 'warning' | 'accent' | 'info' }) {
  const variants = {
    default: 'border-border bg-bg-card text-muted',
    danger: 'border-danger/20 bg-danger/10 text-red-300',
    success: 'border-success/20 bg-success/10 text-green-300',
    warning: 'border-warning/20 bg-warning/10 text-amber-300',
    accent: 'border-accent/20 bg-accent/10 text-accent-light',
    info: 'border-blue-400/20 bg-blue-500/10 text-blue-300',
  }
  return (
    <span className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium ${variants[variant]}`}>
      {children}
    </span>
  )
}

export function Input({ label, ...props }: { label?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      {label && <label className="mb-2 block text-sm font-medium text-muted">{label}</label>}
      <input
        {...props}
        className={`w-full rounded-xl border border-border bg-bg-secondary px-4 py-3 text-text outline-none transition-all duration-200 placeholder:text-muted/50 ${props.className || ''}`}
      />
    </div>
  )
}

export function Select({ label, children, ...props }: { label?: string } & React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div>
      {label && <label className="mb-2 block text-sm font-medium text-muted">{label}</label>}
      <select
        {...props}
        className={`w-full rounded-xl border border-border bg-bg-secondary px-4 py-3 text-text outline-none transition-all duration-200 ${props.className || ''}`}
      >
        {children}
      </select>
    </div>
  )
}

export function Textarea({ label, ...props }: { label?: string } & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <div>
      {label && <label className="mb-2 block text-sm font-medium text-muted">{label}</label>}
      <textarea
        {...props}
        className={`w-full rounded-xl border border-border bg-bg-secondary px-4 py-3 text-text outline-none transition-all duration-200 resize-none placeholder:text-muted/50 ${props.className || ''}`}
      />
    </div>
  )
}

export function Divider() {
  return <div className="border-t border-border" />
}

export function SectionTitle({ children, subtitle }: { children: ReactNode; subtitle?: string }) {
  return (
    <div className="mb-6">
      <h2 className="text-2xl font-bold tracking-tight">{children}</h2>
      {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
    </div>
  )
}
