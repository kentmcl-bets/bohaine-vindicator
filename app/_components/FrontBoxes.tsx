import Link from "next/link"
import { getBuilders, getLedger } from "@/lib/content"
import { MiniRadar } from "./MiniRadar"

const MORE = "inline-block py-2.5 text-sm font-medium text-[var(--accent)] hover:underline underline-offset-4"
const order = (o: number) => ({ "--o": o }) as React.CSSProperties

/** The Ledger's chart in small, linking to the full comparison. */
export function LedgerBox() {
  const { models, axes } = getLedger()
  return (
    <section aria-labelledby="ledger-box" className="box blk" style={order(20)}>
      <h2 id="ledger-box" className="masthead text-[1.7rem] leading-none">The Ledger</h2>
      <p className="mt-1.5 text-[0.8125rem] leading-snug text-[var(--muted)]">
        Three models, side by side. Farther out is better. A dashed edge means the lab didn&apos;t report that score.
      </p>
      <MiniRadar models={models} axes={axes} />
      <Link href="/ledger" className={MORE}>Compare all {models.length} models</Link>
    </section>
  )
}

export function BuildersBox() {
  const builders = getBuilders().slice(0, 3)
  if (builders.length === 0) return null
  return (
    <section aria-labelledby="builders-box" className="box blk" style={order(21)}>
      <h2 id="builders-box" className="masthead text-[1.7rem] leading-none">Builders of Bohaine</h2>
      <ul className="mt-1">
        {builders.map((b) => (
          <li key={b.slug} className="border-b border-[var(--border)]">
            <Link href={`/builders/${b.slug}`} data-track="bet_start" data-where="front" className="group block py-2.5">
              <span className="block text-[1.2rem] leading-tight headline group-hover:underline underline-offset-3">{b.name}</span>
              <span className="read block leading-snug text-[var(--muted)]">{b.one_liner}</span>
            </Link>
          </li>
        ))}
      </ul>
      <Link href="/builders" className={MORE}>Meet the builders</Link>
    </section>
  )
}
