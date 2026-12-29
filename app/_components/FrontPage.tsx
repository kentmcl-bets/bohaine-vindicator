import { getUpcomingDates, type Edition } from "@/lib/content"
import { DatesToKeep } from "./DatesToKeep"
import { EditionNav } from "./EditionNav"
import { EndOfEdition } from "./EndOfEdition"
import { FinePrintBox } from "./FinePrintBox"
import { FollowBlock } from "./FollowBlock"
import { BuildersBox, LedgerBox } from "./FrontBoxes"
import { ClosedStory, DeskLabel, LeadBody } from "./ItemArticle"
import { ShareButton } from "./ShareButton"
import { StillOnTheWire } from "./StillOnTheWire"

/**
 * The front page: the lead in the middle, stories and dates on the left, the Ledger and Builders on the
 * right. On phones it reads lead, dates, stories in rank order, the Fine Print, then the boxes. Works from 1 to 6 stories.
 */
export function FrontPage({ edition, prev, wire }: { edition: Edition; prev?: Edition; wire: Edition[] }) {
  const [lead, ...rest] = edition.items
  const stories = rest.map((item, i) => ({ item, position: i + 2 }))
  // Two on the left, a pair under the lead, any fifth back on the left
  const left = stories.filter((_, i) => i < 2 || i === 4)
  const under = stories.slice(2, 4)
  const dates = getUpcomingDates(edition.date).map((d) => ({ date: d.date, label: d.label, href: `/editions/${d.edition}#${d.item}` }))
  const hasLeft = left.length > 0 || dates.length > 0
  return (
    <div className="mx-auto max-w-6xl px-5 sm:px-8">
      <div className={`front mt-5 lg:mt-7 ${hasLeft ? "" : "no-left"}`}>
        <div className="col-c">
          <article id={lead.slug} className="blk mb-7" style={{ "--o": 1 } as React.CSSProperties}>
            <DeskLabel desk={lead.desk} />
            <h2 className="mt-2 text-[2.1rem] sm:text-[3.1rem] headline leading-[1.05] tracking-[-0.022em] text-balance">{edition.headline}</h2>
            <p className="read mt-3 text-[1.15rem] sm:text-[1.3rem] italic leading-snug text-[var(--muted)] text-pretty">{edition.dek}</p>
            <LeadBody item={lead} front />
            <div className="mt-4"><ShareButton path={`/editions/${edition.date}`} title={edition.headline} /></div>
          </article>
          {under.length > 0 && (
            <div className="pair">
              {under.map((s) => <ClosedStory key={s.item.slug} {...s} />)}
            </div>
          )}
        </div>
        {hasLeft && (
          <div className="col-l">
            <DatesToKeep rows={dates} asOf={edition.date} live />
            {left.map((s) => <ClosedStory key={s.item.slug} {...s} />)}
          </div>
        )}
        <div className="col-r">
          <FinePrintBox fine={edition.fine_print} />
          <LedgerBox />
          <BuildersBox />
        </div>
      </div>
      <StillOnTheWire editions={wire} />
      <EndOfEdition where="front" number={edition.number} />
      <EditionNav prev={prev} front />
      <FollowBlock />
    </div>
  )
}
