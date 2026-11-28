/**
 * Red Rabbit Icon System
 * Red circle background + white SVG icon (consistent with /about signal cards)
 */

type IconProps = {
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const sizes = {
  sm: 'h-7 w-7',
  md: 'h-9 w-9',
  lg: 'h-11 w-11',
}

const svgSizes = {
  sm: 'h-3.5 w-3.5',
  md: 'h-4.5 w-4.5',
  lg: 'h-5 w-5',
}

function IconCircle({ children, size = 'md', className = '' }: IconProps & { children: React.ReactNode }) {
  return (
    <div className={`${sizes[size]} rounded-xl bg-accent/15 flex items-center justify-center shrink-0 ${className}`}>
      {children}
    </div>
  )
}

// Home / Dashboard
export function IconHome({ size = 'md', className }: IconProps) {
  return (
    <IconCircle size={size} className={className}>
      <svg className={`${svgSizes[size]} text-accent-light`} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-4 0a1 1 0 01-1-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 01-1 1" />
      </svg>
    </IconCircle>
  )
}

// Sessions / Target
export function IconTarget({ size = 'md', className }: IconProps) {
  return (
    <IconCircle size={size} className={className}>
      <svg className={`${svgSizes[size]} text-accent-light`} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
        <circle cx="12" cy="12" r="10" /><circle cx="12" cy="12" r="6" /><circle cx="12" cy="12" r="2" fill="currentColor" />
      </svg>
    </IconCircle>
  )
}

// New / Plus
export function IconPlus({ size = 'md', className }: IconProps) {
  return (
    <IconCircle size={size} className={className}>
      <svg className={`${svgSizes[size]} text-accent-light`} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
      </svg>
    </IconCircle>
  )
}

// Chart / Analytics
export function IconChart({ size = 'md', className }: IconProps) {
  return (
    <IconCircle size={size} className={className}>
      <svg className={`${svgSizes[size]} text-accent-light`} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 3v18h18M7 16l4-4 4 4 5-5" />
      </svg>
    </IconCircle>
  )
}

// Warning / High Risk
export function IconWarning({ size = 'md', className }: IconProps) {
  return (
    <IconCircle size={size} className={className}>
      <svg className={`${svgSizes[size]} text-red-400`} fill="currentColor" viewBox="0 0 24 24">
        <path d="M12 2L1 21h22L12 2zm0 3.5L19.5 19h-15L12 5.5zM11 10v4h2v-4h-2zm0 6v2h2v-2h-2z" />
      </svg>
    </IconCircle>
  )
}

// Clock / Pending
export function IconClock({ size = 'md', className }: IconProps) {
  return (
    <IconCircle size={size} className={className}>
      <svg className={`${svgSizes[size]} text-accent-light`} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
        <circle cx="12" cy="12" r="10" /><path strokeLinecap="round" d="M12 6v6l4 2" />
      </svg>
    </IconCircle>
  )
}

// Check / Completed
export function IconCheck({ size = 'md', className }: IconProps) {
  return (
    <IconCircle size={size} className={className}>
      <svg className={`${svgSizes[size]} text-emerald-400`} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
      </svg>
    </IconCircle>
  )
}

// Flask / Demo
export function IconFlask({ size = 'md', className }: IconProps) {
  return (
    <IconCircle size={size} className={className}>
      <svg className={`${svgSizes[size]} text-accent-light`} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 3h6m-5 0v5.172a2 2 0 01-.586 1.414L5 14l1.5 2L9 19h6l2.5-3L19 14l-4.414-4.414A2 2 0 0114 8.172V3" />
      </svg>
    </IconCircle>
  )
}

// Book / About
export function IconBook({ size = 'md', className }: IconProps) {
  return (
    <IconCircle size={size} className={className}>
      <svg className={`${svgSizes[size]} text-accent-light`} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
      </svg>
    </IconCircle>
  )
}

// Chat / Feedback
export function IconChat({ size = 'md', className }: IconProps) {
  return (
    <IconCircle size={size} className={className}>
      <svg className={`${svgSizes[size]} text-accent-light`} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
      </svg>
    </IconCircle>
  )
}

// Record / Play
export function IconRecord({ size = 'md', className }: IconProps) {
  return (
    <IconCircle size={size} className={className}>
      <svg className={`${svgSizes[size]} text-accent-light`} fill="currentColor" viewBox="0 0 24 24">
        <path d="M8 5v14l11-7z" />
      </svg>
    </IconCircle>
  )
}

// Report / Document
export function IconReport({ size = 'md', className }: IconProps) {
  return (
    <IconCircle size={size} className={className}>
      <svg className={`${svgSizes[size]} text-accent-light`} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    </IconCircle>
  )
}
