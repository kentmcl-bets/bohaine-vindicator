import Link from "next/link"
import { DESK_LABEL, formatDate, type Edition } from "@/lib/content"

/** How far back the front page keeps earlier stories, and how many per edition. */
export const WIRE_DAYS = 5
const PER_EDITION = 2

/** Earlier editions within WIRE_DAYS of the latest one (newest first). */
export function wireEditions(latest: Edition, all: Edition[]): Edition[] {
  const cutoff = new Date(`${latest.date}T00:00:00Z`).getTime() - WIRE_DAYS * 86_400_000
  return all.filter((e) => e.date < latest.date && new Date(`${e.date}T00:00:00Z`).getTime() >= cutoff)
}

/** Front page only: the top stories from the last few days, so a twice-a-week reader misses nothing. */
export function StillOnTheWire({ editions }: { editions: Edition[] }) {
  if (editions.length === 0) return null
  return (
    <section aria-labelledby="wire-heading" className="mt-4 mb-0 border-t border-[var(--text)] pt-6">
      <h2 id="wire-heading" className="smallcaps text-xs text-[var(--muted)]">Still on the wire</h2>
      <ol className="mt-3 divide-y divide-[var(--border)]">
        {editions.flatMap((e) =>
          e.items.slice(0, PER_EDITION).map((it) => (
            <li key={`${e.date}-${it.slug}`}>
              <Link
                href={`/editions/${e.date}#${it.slug}`}
                data-track="bet_start"
                data-where="front"
                className="group flex flex-col gap-1 py-4 sm:flex-row sm:items-baseline sm:gap-6"
              >
                <span className="smallcaps shrink-0 text-[0.65rem] text-[var(--muted)] sm:w-40">
                  {formatDate(e.date, "short")} <span aria-hidden>·</span> {DESK_LABEL[it.desk]}
                </span>
                <span className="headline text-lg leading-snug group-hover:underline underline-offset-2">{it.title}</span>
              </Link>
            </li>
          )),
        )}
      </ol>
    </section>
  )
}
