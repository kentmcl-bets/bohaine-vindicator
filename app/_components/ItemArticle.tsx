import Link from "next/link"
import { getCatalogEntryAny, DESK_LABEL, formatDate, type Item } from "@/lib/content"
import { storyId, type Ranked } from "@/lib/rank"
import { Rich } from "./Rich"
import { StoryPhoto } from "./StoryPhoto"
import { StoryDetails } from "./StoryDetails"
import { StoryFigure } from "./StoryFigure"
import { ShareButton } from "./ShareButton"
import { VoteButtons } from "./VoteButtons"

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

/** Desk, then how old the story is, then the readers' tag if they gave it one. */
function Kicker({ s }: { s: Ranked }) {
  return (
    <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1 smallcaps text-[0.7rem]">
      {s.hot && <span className="bg-[var(--accent)] px-1.5 py-0.5 text-white">Hot story</span>}
      <span className="text-[var(--accent)]">{DESK_LABEL[s.item.desk]}</span>
      <span className="text-[var(--muted)]">{s.fresh ? "New today" : formatDate(s.edition.date, "short").replace(/, \d{4}$/, "")}</span>
    </span>
  )
}

/** Later news on a story that's still up, so an old story never reads as the latest word. */
function UpdateNote({ item }: { item: Item }) {
  if (!item.update) return null
  return (
    <p className="read mt-3 border-l-[3px] border-[var(--accent)] pl-3 text-[1.03rem] leading-[1.45] text-[var(--body)]">
      <b className="font-sans text-sm font-semibold">Update, {formatDate(item.update.date, "short").replace(/, \d{4}$/, "")}: </b>
      {item.update.text}{" "}
      <a href={item.update.source_url} target="_blank" rel="noopener" data-track="cta_click" data-where="source" className="link">Source</a>
    </p>
  )
}

function Upshot({ item, big }: { item: Item; big?: boolean }) {
  if (big) {
    return (
      <div className="mt-4 border-y border-[var(--text)] py-3.5">
        <p className="smallcaps text-[0.7rem] text-[var(--accent)]">The upshot</p>
        <p className="mt-1.5 text-[1.2rem] leading-snug headline tracking-normal">{item.why}</p>
      </div>
    )
  }
  return (
    <span className="read mt-2.5 block text-[1.03rem] leading-[1.45] text-[var(--text)]">
      <b className="font-sans text-sm font-semibold text-[var(--accent)]">The upshot: </b>{item.why}
    </span>
  )
}

/** The lead story's text. The edition headline and dek above it stand in for the item's own title. */
export function LeadBody({ item, date, title, front }: { item: Item; date: string; title: string; front?: boolean }) {
  return (
    <>
      {item.image && <StoryPhoto photo={item.image} lead />}
      <StoryFigure figure={item.figure} asOf={date} />
      <UpdateNote item={item} />
      <div className={`lead-body read ${item.image ? "mt-4" : "mt-5 border-t border-[var(--border)] pt-4"} text-[1.0625rem] leading-[1.52] text-[var(--body)]`}>
        <Rich text={item.body} />
      </div>
      <Upshot item={item} big />
      <SourceLine item={item} front={front} />
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <ShareButton path={`/editions/${date}`} title={title} />
        <VoteButtons id={storyId(date, item.slug)} />
      </div>
    </>
  )
}

export function FrontLead({ s }: { s: Ranked }) {
  return (
    <article className="blk mb-7" style={{ "--o": 1 } as React.CSSProperties}>
      <Kicker s={s} />
      <h2 className="mt-2 text-[2.1rem] sm:text-[3.1rem] headline leading-[1.05] tracking-[-0.022em] text-balance">{s.title}</h2>
      {s.dek && <p className="read mt-3 text-[1.15rem] sm:text-[1.3rem] italic leading-snug text-[var(--muted)] text-pretty">{s.dek}</p>}
      <LeadBody item={s.item} date={s.edition.date} title={s.title} front />
    </article>
  )
}

/** Front page: what happened and the upshot, with the full story one tap away. */
export function FrontStory({ s, position }: { s: Ranked; position: number }) {
  const { item } = s
  return (
    <article className="story blk" style={{ "--o": position } as React.CSSProperties}>
      <StoryDetails desk={item.desk} position={position}>
        <summary>
          <Kicker s={s} />
          <h3 className="mt-1.5 text-[1.45rem] leading-[1.15] headline text-balance">{s.title}</h3>
          {item.image && <StoryPhoto photo={item.image} linkCredit={false} crop />}
          <StoryFigure figure={item.figure} asOf={s.edition.date} />
          {item.what && <span className="when-closed read mt-2.5 block text-[1.03rem] leading-[1.45] text-[var(--body)]">{item.what}</span>}
          <Upshot item={item} />
          <span className="when-closed mt-1 inline-block py-1.5 text-sm font-medium text-[var(--accent)]">Read the story</span>
          <span className="when-open mt-1 inline-block py-1.5 text-sm font-medium text-[var(--muted)]">Close</span>
        </summary>
        <div className="read mt-2 space-y-3 text-[1.0625rem] leading-[1.52] text-[var(--body)]"><Rich text={item.body} /></div>
        <SourceLine item={item} front />
      </StoryDetails>
      <UpdateNote item={item} />
      <div className="mt-2.5"><VoteButtons id={s.id} /></div>
    </article>
  )
}

/** Edition pages: the same story, printed in full. */
export function OpenStory({ item, date }: { item: Item; date: string }) {
  return (
    <article id={item.slug} className="story scroll-mt-6 break-inside-avoid">
      <DeskLabel desk={item.desk} />
      <h2 className="mt-1.5 text-[1.55rem] leading-[1.15] headline text-balance">{item.title}</h2>
      {item.image && <StoryPhoto photo={item.image} />}
      <StoryFigure figure={item.figure} asOf={date} />
      <UpdateNote item={item} />
      <div className="read mt-3 space-y-3 text-[1.0625rem] leading-[1.52] text-[var(--body)]"><Rich text={item.body} /></div>
      <Upshot item={item} />
      <SourceLine item={item} />
      <div className="mt-3"><VoteButtons id={storyId(date, item.slug)} /></div>
    </article>
  )
}
