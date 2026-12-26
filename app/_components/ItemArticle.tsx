import Link from "next/link"
import { getCatalogEntryAny, DESK_LABEL, type Item } from "@/lib/content"
import { Rich } from "./Rich"

type Where = "front" | undefined

/** The item's desk, linking to that desk's page. */
export function DeskLabel({ desk }: { desk: Item["desk"] }) {
  return (
    <p className="smallcaps text-xs">
      <Link href={`/desks/${desk}`} className="text-[var(--accent)] hover:text-[var(--accent-hover)] hover:underline underline-offset-4">
        {DESK_LABEL[desk]}
      </Link>
    </p>
  )
}

function Tags({ item, where }: { item: Item; where: Where }) {
  if (!item.catalog.length) return null
  return (
    <ul className="mt-4 flex flex-wrap gap-2" aria-label="In the catalog">
      {item.catalog.map((slug) => {
        const c = getCatalogEntryAny(slug)
        if (!c) return null
        return (
          <li key={slug}>
            <Link
              href={`/catalog/${slug}`}
              {...(where ? { "data-track": "bet_start", "data-where": where } : {})}
              className="inline-block rounded-full border border-[var(--border)] px-2.5 py-0.5 text-xs text-[var(--muted)] hover:border-[var(--text)] hover:text-[var(--text)]"
            >
              {c.name}
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

function Why({ why }: { why: string }) {
  return (
    <p className="mt-4 border-l-2 border-[var(--accent)] pl-3 text-[0.95rem] leading-relaxed text-[var(--text)]">
      <span className="smallcaps mr-1.5 text-[0.7rem] text-[var(--muted)]">Why it matters</span>
      {why}
    </p>
  )
}

function Source({ item }: { item: Item }) {
  return (
    <p className="mt-3 text-sm text-[var(--muted)]">
      Source:{" "}
      <a href={item.source_url} target="_blank" rel="noopener" data-track="cta_click" data-where="source" className="link">
        {item.source_name}
      </a>
    </p>
  )
}

/** The lead story. The edition headline sits above it, so the item title runs as a subhead. */
export function LeadItem({ item, where }: { item: Item; where: Where }) {
  return (
    <article id={item.slug} className="scroll-mt-6">
      <h2 className="text-xl sm:text-2xl headline leading-snug">{item.title}</h2>
      <div className="mt-3 space-y-4 text-[1.0625rem] sm:text-lg leading-[1.65] text-[var(--body)]">
        <Rich text={item.body} />
      </div>
      <Why why={item.why} />
      <Source item={item} />
      <Tags item={item} where={where} />
    </article>
  )
}

export function StoryItem({ item, where }: { item: Item; where: Where }) {
  return (
    <article id={item.slug} className="scroll-mt-6 border-t border-[var(--border)] pt-6">
      <DeskLabel desk={item.desk} />
      <h3 className="mt-2 text-xl headline leading-snug">{item.title}</h3>
      <div className="mt-3 space-y-4 text-[1.0625rem] leading-[1.65] text-[var(--body)]">
        <Rich text={item.body} />
      </div>
      <Why why={item.why} />
      <Source item={item} />
      <Tags item={item} where={where} />
    </article>
  )
}
