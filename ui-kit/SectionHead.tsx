'use client'

type SectionHeadProps = {
  /** e.g. "08 / PLANS" */
  index?: string
  /** small uppercase tracked label (e.g. "MEMBERSHIP") */
  kicker?: string
  /** big serif drama line, supports \n for line break */
  title: string
  /** quieter line below title */
  subtitle?: string
  /** alignment */
  align?: 'left' | 'center'
}

export default function SectionHead({
  index,
  kicker,
  title,
  subtitle,
  align = 'center',
}: SectionHeadProps) {
  const ac = align === 'center' ? 'items-center text-center' : 'items-start text-left'
  return (
    <div className={`relative mb-14 flex flex-col gap-3 ${ac}`}>
      <div
        aria-hidden
        className="pointer-events-none absolute -top-10 left-1/2 h-32 w-[36rem] max-w-full -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(185,28,28,0.18),transparent_70%)] blur-2xl"
      />
      {index && (
        <div data-su className="relative font-mono text-[10px] uppercase tracking-[0.45em] text-red-400/70">
          {index}
        </div>
      )}
      {kicker && (
        <div data-su className="relative inline-flex items-center gap-2 self-center rounded-full border border-red-700/30 bg-black/40 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.3em] text-red-300/85 backdrop-blur-md">
          {kicker}
        </div>
      )}
      <h2 className="relative mt-2 font-serif text-4xl font-medium leading-[1.02] tracking-tight text-white md:text-5xl lg:text-[clamp(2.5rem,5vw,4.25rem)]">
        {title.split('\n').map((line, i) => (
          <span key={i} data-su className="block">
            {line}
          </span>
        ))}
      </h2>
      {subtitle && (
        <p data-su className="relative mt-2 max-w-xl text-sm leading-relaxed text-white/45 md:text-base">
          {subtitle}
        </p>
      )}
    </div>
  )
}
