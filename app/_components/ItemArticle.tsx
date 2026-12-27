import Link from "next/link"
import { getCatalogEntryAny, DESK_LABEL, type Item } from "@/lib/content"
import { Rich } from "./Rich"
import { StoryPhoto } from "./StoryPhoto"
import { StoryDetails } from "./StoryDetails"

/** The item's desk, linking to that desk's page. */
export function DeskLabel({ desk }: { desk: Item["desk"] }) {
  return (
    <p className="smallcaps text-[0.7rem]">
      <Link href={`/desks/${desk}`} className="text-[var(--accent)] hover:underline underline-offset-4">
        {DESK_LABEL[desk]}
      </Link>
    </p>
  )
}

/** Source link and catalog entries, on one quiet line. */
export function SourceLine({ item, front }: { item: Item; front?: boolean }) {
  const entries = item.catalog.map((s) => getCatalogEntryAny(s)).filter((c) => c !== undefined)
  return (
    <p className="mt-3 font-sans text-sm leading-relaxed text-[var(--muted)]">
      Source:{" "}
      <a href={item.source_url} target="_blank" rel="noopener" data-track="cta_click" data-where="source" className="link">
        {item.source_name}
      </a>
      {entries.length > 0 && (
        <>
          <span aria-hidden> · </span>More on{" "}
          {entries.map((c, i) => (
            <span key={c.slug}>
              {i > 0 && ", "}
              <Link
                href={`/catalog/${c.slug}`}
                {...(front ? { "data-track": "bet_start", "data-where": "front" } : {})}
                className="underline decoration-[var(--border-strong)] underline-offset-3 hover:text-[var(--text)]"
              >
                {c.name}
              </Link>
            </span>
          ))}
        </>
      )}
    </p>
  )
}

/** The lead story's text. The edition headline and dek above it stand in for the item's own title. */
export function LeadBody({ item, front }: { item: Item; front?: boolean }) {
  return (
    <>
      {item.image && <StoryPhoto photo={item.image} lead />}
      <div className={`lead-body read ${item.image ? "mt-4" : "mt-5 border-t border-[var(--border)] pt-4"} text-[1.0625rem] leading-[1.52] text-[var(--body)]`}>
        <Rich text={item.body} />
      </div>
      <div className="mt-4 border-y border-[var(--text)] py-3.5">
        <p className="smallcaps text-[0.7rem] text-[var(--accent)]">Why it matters</p>
        <p className="mt-1.5 text-[1.2rem] leading-snug headline tracking-normal">{item.why}</p>
      </div>
      <SourceLine item={item} front={front} />
    </>
  )
}

function StoryBody({ item, front }: { item: Item; front?: boolean }) {
  return (
    <>
      <div className="read mt-3 space-y-3 text-[1.0625rem] leading-[1.52] text-[var(--body)]">
        <Rich text={item.body} />
      </div>
      <SourceLine item={item} front={front} />
    </>
  )
}

/** Front page: headline and why it matters, with the story one tap away. */
export function ClosedStory({ item, position }: { item: Item; position: number }) {
  return (
    <StoryDetails id={item.slug} desk={item.desk} position={position}>
      <summary>
        <span className="block smallcaps text-[0.7rem] text-[var(--accent)]">{DESK_LABEL[item.desk]}</span>
        <h3 className="mt-1.5 text-[1.45rem] leading-[1.15] headline text-balance">{item.title}</h3>
        {item.image && <StoryPhoto photo={item.image} linkCredit={false} />}
        <span className="read mt-2 block text-[1.03rem] leading-[1.45] text-[var(--body)]">{item.why}</span>
        <span className="when-closed mt-1 inline-block py-1.5 text-sm font-medium text-[var(--accent)]">Read the story</span>
        <span className="when-open mt-1 inline-block py-1.5 text-sm font-medium text-[var(--muted)]">Close</span>
      </summary>
      <StoryBody item={item} front />
    </StoryDetails>
  )
}

/** Edition pages: the same story, printed in full. */
export function OpenStory({ item }: { item: Item }) {
  return (
    <article id={item.slug} className="story scroll-mt-6 break-inside-avoid">
      <DeskLabel desk={item.desk} />
      <h2 className="mt-1.5 text-[1.55rem] leading-[1.15] headline text-balance">{item.title}</h2>
      {item.image && <StoryPhoto photo={item.image} />}
      <p className="read mt-2 text-[1.1rem] italic leading-snug text-[var(--muted)]">{item.why}</p>
      <StoryBody item={item} />
    </article>
  )
}
