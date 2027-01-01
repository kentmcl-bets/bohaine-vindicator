import type { Figure } from "@/lib/content-core"

const day = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-US", { timeZone: "UTC", month: "short", day: "numeric" })

/** A small chart from the story's own source: price bars or a run of dates. Spans only, so it can sit in a summary. */
export function StoryFigure({ figure, asOf }: { figure?: Figure; asOf: string }) {
  if (!figure) return null
  if (figure.kind === "bars") {
    const max = Math.max(...figure.rows.map((r) => r.value))
    const top = figure.rows.findIndex((r) => r.value === max)
    return (
      <span className="mt-3 block max-w-[30rem] border-y border-[var(--border)] py-3 font-sans text-sm">
        <span className="mb-1 block text-xs leading-snug text-[var(--muted)]">{figure.title}</span>
        {figure.rows.map((r, i) => (
          <span key={r.label} className="mt-1.5 grid grid-cols-[minmax(4.3rem,auto)_1fr_auto] items-center gap-2.5">
            <span>{r.label}</span>
            <span aria-hidden className="block h-3.5" style={{ width: `${Math.max(1, (r.value / max) * 100)}%`, background: i === top ? "var(--accent)" : "var(--text)" }} />
            <span className="min-w-12 text-right font-semibold tabular-nums">{r.display}</span>
          </span>
        ))}
      </span>
    )
  }
  const next = figure.points.findIndex((p) => p.date >= asOf)
  return (
    <span className="mt-4 block max-w-[34rem] font-sans text-xs leading-snug">
      {figure.title && <span className="mb-2.5 block text-[var(--muted)]">{figure.title}</span>}
      <span className="relative grid gap-x-2" style={{ gridTemplateColumns: `repeat(${figure.points.length}, minmax(0, 1fr))` }}>
        <span aria-hidden className="absolute inset-x-0 top-[5px] border-t-2 border-[var(--border-strong)]" />
        {figure.points.map((p, i) => {
          const color = i === next ? "var(--accent)" : "var(--text)"
          return (
            <span key={p.date} className="relative block">
              <span aria-hidden className="mb-1.5 block h-3 w-3 rounded-full" style={{ background: color }} />
              <span className="block font-semibold" style={{ color }}>{day(p.date)}</span>
              {p.label}
            </span>
          )
        })}
      </span>
    </span>
  )
}
