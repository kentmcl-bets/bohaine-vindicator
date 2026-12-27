"use client"

import Link from "next/link"
import { useSyncExternalStore } from "react"

export type DateRow = { date: string; label: string; href: string }

const noop = () => () => {}
const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York" }).format(new Date())
const short = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-US", { timeZone: "UTC", month: "short", day: "numeric" })

/**
 * Deadlines from recent stories. The page is static, so with `live` the browser drops any date that has
 * passed since the last build; the box goes away when none are left.
 */
export function DatesToKeep({ rows, asOf, live, max = 4 }: { rows: DateRow[]; asOf: string; live?: boolean; max?: number }) {
  const now = useSyncExternalStore(noop, today, () => asOf)
  const left = (live ? rows.filter((r) => r.date >= now) : rows).slice(0, max)
  if (left.length === 0) return null
  return (
    <section aria-labelledby="dates" className="box blk" style={{ "--o": 2 } as React.CSSProperties}>
      <h2 id="dates" className="masthead text-[1.7rem] leading-none">Dates to keep</h2>
      <ul className="mt-2">
        {left.map((r) => (
          <li key={r.date + r.label} className="border-b border-[var(--border)]">
            <Link href={r.href} className="group grid grid-cols-[3.6rem_1fr] items-baseline gap-2 py-2.5">
              <time dateTime={r.date} className="text-sm font-semibold tabular-nums text-[var(--accent)]">{short(r.date)}</time>
              <span className="read text-[1.03rem] leading-snug group-hover:underline underline-offset-3">{r.label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
