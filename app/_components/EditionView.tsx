import Link from "next/link"
import { formatDate, DESK_LABEL, type Edition } from "@/lib/content"
import { EndOfEdition } from "./EndOfEdition"
import { FollowBlock } from "./FollowBlock"
import { DeskLabel, LeadItem, StoryItem } from "./ItemArticle"
import { ShareButton } from "./ShareButton"
import { StillOnTheWire } from "./StillOnTheWire"

/**
 * One edition: the lead (headline, dek, first item) with an "In this edition" index beside it on
 * desktop, then the rest in two columns. Shared by the front page and /editions/[date].
 */
export function EditionView({
  edition,
  where,
  prev,
  next,
  showDateline,
  wire,
}: {
  edition: Edition
  where: "front" | "edition"
  prev?: Edition
  next?: Edition
  showDateline?: boolean
  /** Front page only: earlier editions for the "Still on the wire" strip */
  wire?: Edition[]
}) {
  const [lead, ...rest] = edition.items
  const path = `/editions/${edition.date}`
  const fromFront = where === "front" ? "front" : undefined
  const HeadlineTag = where === "front" ? "h2" : "h1"
  return (
    <div className="mx-auto max-w-6xl px-5 sm:px-8">
      {edition.sample && (
        <p className="mt-6 rounded-lg bg-amber-50 px-4 py-2 text-sm text-amber-900">
          Sample edition: placeholder copy for checking the layout. Hidden once the paper launches.
        </p>
      )}
      <div className="mt-8 sm:mt-12 grid gap-10 lg:grid-cols-[minmax(0,1fr)_17rem] lg:gap-16">
        <div className="max-w-[44rem]">
          {showDateline && (
            <p className="smallcaps text-xs text-[var(--muted)]">
              No. {edition.number} <span aria-hidden>·</span> {formatDate(edition.date)}
            </p>
          )}
          {!showDateline && <DeskLabel desk={lead.desk} />}
          <HeadlineTag className="mt-3 text-[1.8rem] sm:text-5xl headline leading-[1.15] sm:leading-[1.08] text-balance">
            {edition.headline}
          </HeadlineTag>
          <p className="mt-4 text-lg sm:text-xl leading-snug text-[var(--muted)] text-pretty">{edition.dek}</p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <ShareButton path={path} title={edition.headline} />
            {where === "front" && (
              <Link href={path} data-track="bet_start" data-where="front" className="text-sm text-[var(--muted)] hover:text-[var(--text)]">
                Permalink
              </Link>
            )}
          </div>
          <div className="mt-8 border-t border-[var(--text)] pt-6">
            {showDateline && <div className="mb-2"><DeskLabel desk={lead.desk} /></div>}
            <LeadItem item={lead} where={fromFront} />
          </div>
        </div>

        <aside aria-label="In this edition" className="lg:sticky lg:top-8 lg:self-start lg:border-l lg:border-[var(--border)] lg:pl-8">
          <h2 className="smallcaps text-xs text-[var(--muted)]">In this edition</h2>
          <ol className="mt-3 divide-y divide-[var(--border)] border-y border-[var(--border)]">
            {edition.items.map((it, i) => (
              <li key={it.slug}>
                <a href={`#${it.slug}`} className="flex gap-3 py-3 group">
                  <span className="w-4 shrink-0 text-sm tabular-nums text-[var(--muted)]">{i + 1}</span>
                  <span>
                    <span className="block smallcaps text-[0.65rem] text-[var(--muted)]">{DESK_LABEL[it.desk]}</span>
                    <span className="block text-[0.95rem] leading-snug group-hover:underline underline-offset-2">{it.title}</span>
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </aside>
      </div>

      {rest.length > 0 && (
        // CSS columns (not a grid) so uneven story lengths balance instead of leaving an orphan row
        <div className="mt-14 md:columns-2 md:gap-12 [&>article]:mb-12 [&>article]:break-inside-avoid">
          {rest.map((it) => (
            <StoryItem key={it.slug} item={it} where={fromFront} />
          ))}
        </div>
      )}

      <div className="max-w-[44rem] mx-auto">
        {wire && <StillOnTheWire editions={wire} />}
        <EndOfEdition where={where} number={edition.number} />
        <nav aria-label="Editions" className="mt-8 flex flex-wrap items-center justify-between gap-4 text-sm">
          {prev ? (
            <Link href={`/editions/${prev.date}`} {...(where === "front" ? { "data-track": "bet_start", "data-where": "front" } : {})} className="group">
              <span className="block smallcaps text-[0.7rem] text-[var(--muted)]">← Previous edition</span>
              <span className="mt-0.5 block font-medium group-hover:underline underline-offset-2">No. {prev.number}, {formatDate(prev.date, "short")}</span>
            </Link>
          ) : <span />}
          {next ? (
            <Link href={`/editions/${next.date}`} className="group text-right">
              <span className="block smallcaps text-[0.7rem] text-[var(--muted)]">Next edition →</span>
              <span className="mt-0.5 block font-medium group-hover:underline underline-offset-2">No. {next.number}, {formatDate(next.date, "short")}</span>
            </Link>
          ) : (
            <Link href="/editions" className="group text-right">
              <span className="block smallcaps text-[0.7rem] text-[var(--muted)]">Archive →</span>
              <span className="mt-0.5 block font-medium group-hover:underline underline-offset-2">All editions</span>
            </Link>
          )}
        </nav>
        <FollowBlock />
      </div>
    </div>
  )
}
