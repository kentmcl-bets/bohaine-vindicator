import Link from "next/link"
import { getEditions, getUpcomingDates, getVotes, type Edition } from "@/lib/content"
import { rankStories } from "@/lib/rank"
import { DatesToKeep } from "./DatesToKeep"
import { EditionNav } from "./EditionNav"
import { EndOfEdition } from "./EndOfEdition"
import { FinePrintBox } from "./FinePrintBox"
import { FollowBlock } from "./FollowBlock"
import { BuildersBox, LedgerBox } from "./FrontBoxes"
import { FrontLead, FrontStory } from "./ItemArticle"

/**
 * One ranked page across the last week (lib/rank.ts). The top story leads in the middle; the next ones run down
 * the left, in a pair under it, then on the right with the dates and boxes. Phones read in rank order.
 */
export function FrontPage({ edition }: { edition: Edition }) {
  const { front, alsoToday } = rankStories(getEditions(), getVotes())
  const [lead, ...rest] = front
  const placed = rest.map((s, i) => ({ s, position: i + 2 }))
  // A full week: three stories left, a pair under the lead, the last one atop the boxes, so the columns end together
  const full = placed.length === 6
  const left = placed.slice(0, full ? 3 : 2)
  const under = placed.slice(left.length, full ? 5 : undefined)
  const right = full ? placed.slice(5) : []
  const dates = getUpcomingDates(edition.date).map((d) => ({ date: d.date, label: d.label, href: `/editions/${d.edition}#${d.item}` }))
  const hasLeft = left.length > 0
  return (
    <div className="mx-auto max-w-6xl px-5 sm:px-8">
      <p className="read border-b border-[var(--border)] py-2.5 text-center text-[1rem] leading-snug text-[var(--muted)] text-balance">
        News for people building with AI, and with their wits about them. The biggest stories stay up until something beats them.
      </p>
      <div className={`front mt-5 lg:mt-7 ${hasLeft ? "" : "no-left"}`}>
        <div className="col-c">
          <FrontLead s={lead} />
          {under.length > 0 && <div className="pair">{under.map((p) => <FrontStory key={p.s.id} {...p} />)}</div>}
        </div>
        {hasLeft && (
          <div className="col-l">
            {left.map((p) => <FrontStory key={p.s.id} {...p} />)}
          </div>
        )}
        <div className="col-r">
          <DatesToKeep rows={dates} asOf={edition.date} live />
          {right.map((p) => <FrontStory key={p.s.id} {...p} />)}
          <FinePrintBox fine={edition.fine_print} />
          <LedgerBox />
        </div>
      </div>
      <BuildersBox />
      {alsoToday.length > 0 && (
        <section aria-labelledby="also" className="box mt-4">
          <h2 id="also" className="masthead text-[1.7rem] leading-none">Also today</h2>
          <ul className="mt-2 divide-y divide-[var(--border)]">
            {alsoToday.map((s) => (
              <li key={s.id}>
                <Link href={`/editions/${s.id.replace("/", "#")}`} data-track="bet_start" data-where="front" className="group block py-3.5">
                  <span className="headline text-lg leading-snug group-hover:underline underline-offset-2">{s.title}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      <EndOfEdition where="front" number={edition.number} />
      <EditionNav prev={edition} front />
      <FollowBlock />
    </div>
  )
}
