import { formatDate, type Edition } from "@/lib/content"
import { DatesToKeep } from "./DatesToKeep"
import { EditionNav } from "./EditionNav"
import { EndOfEdition } from "./EndOfEdition"
import { FinePrintBox } from "./FinePrintBox"
import { FollowBlock } from "./FollowBlock"
import { DeskLabel, LeadBody, OpenStory } from "./ItemArticle"
import { ShareButton } from "./ShareButton"

/** An edition's own page: every story printed in full, for shared links and search. */
export function EditionView({ edition, prev, next }: { edition: Edition; prev?: Edition; next?: Edition }) {
  const [lead, ...rest] = edition.items
  const dates = edition.dates.map((d) => ({ date: d.date, label: d.label, href: `#${d.item}` }))
  return (
    <div className="mx-auto max-w-5xl px-5 sm:px-8">
      {edition.sample && (
        <p className="mt-6 border border-[var(--border-strong)] px-4 py-2 text-sm">
          Sample edition: placeholder copy for checking the layout. Hidden once the paper launches.
        </p>
      )}
      <p className="mt-6 sm:mt-9 smallcaps text-[0.7rem] text-[var(--muted)]">
        No. {edition.number} <span aria-hidden>·</span> <time dateTime={edition.date}>{formatDate(edition.date)}</time>
      </p>
      <div className={`mt-4 grid gap-x-12 gap-y-8 ${dates.length ? "lg:grid-cols-[minmax(0,1fr)_16rem]" : ""}`}>
        <article id={lead.slug} className="scroll-mt-6">
          <DeskLabel desk={lead.desk} />
          <h1 className="mt-2 text-[2.1rem] sm:text-[3.1rem] headline leading-[1.05] tracking-[-0.022em] text-balance">{edition.headline}</h1>
          <p className="read mt-3 text-[1.15rem] sm:text-[1.3rem] italic leading-snug text-[var(--muted)] text-pretty">{edition.dek}</p>
          <LeadBody item={lead} />
          <div className="mt-4"><ShareButton path={`/editions/${edition.date}`} title={edition.headline} /></div>
        </article>
        {dates.length > 0 && <aside><DatesToKeep rows={dates} asOf={edition.date} /></aside>}
      </div>
      {rest.length > 0 && (
        // CSS columns (not a grid) so uneven story lengths balance instead of leaving an orphan row
        <div className="mt-4 border-t-[3px] border-[var(--text)] pt-5 md:columns-2 md:gap-12">
          {rest.map((it) => <OpenStory key={it.slug} item={it} />)}
        </div>
      )}
      {edition.fine_print && <div className="mt-6"><FinePrintBox fine={edition.fine_print} wide /></div>}
      <EndOfEdition where="edition" number={edition.number} />
      <EditionNav prev={prev} next={next} />
      <FollowBlock />
    </div>
  )
}
