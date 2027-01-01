import Link from "next/link"
import { formatDate, type Edition } from "@/lib/content"

const LABEL = "block smallcaps text-[0.7rem] text-[var(--muted)]"
const TITLE = "mt-1 block headline text-lg leading-snug group-hover:underline underline-offset-3"

/** Previous / next edition, or the archive when there's nothing newer. */
export function EditionNav({ prev, next, front }: { prev?: Edition; next?: Edition; front?: boolean }) {
  return (
    <nav aria-label="Editions" className="mt-8 flex flex-wrap items-start justify-between gap-6">
      {prev ? (
        <Link href={`/editions/${prev.date}`} {...(front ? { "data-track": "bet_start", "data-where": "front" } : {})} className="group">
          <span className={LABEL}>{front ? "Today's edition in full" : "← Previous edition"}</span>
          <span className={TITLE}>No. {prev.number}, {formatDate(prev.date, "short")}</span>
        </Link>
      ) : <span />}
      <Link href={next ? `/editions/${next.date}` : "/editions"} className="group text-right">
        <span className={LABEL}>{next ? "Next edition →" : "Archive →"}</span>
        <span className={TITLE}>{next ? `No. ${next.number}, ${formatDate(next.date, "short")}` : "All editions"}</span>
      </Link>
    </nav>
  )
}
