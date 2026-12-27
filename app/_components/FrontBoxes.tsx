import Link from "next/link"
import { getBuilders, getLedger } from "@/lib/content"
import { money } from "@/lib/ledger"

const MORE = "inline-block py-2.5 text-sm font-medium text-[var(--accent)] hover:underline underline-offset-4"
const order = (o: number) => ({ "--o": o }) as React.CSSProperties

/** The four models with the highest lab-reported coding score, and what they cost. */
export function LedgerBox() {
  const { models, axes } = getLedger()
  const coding = axes.find((a) => a.key === "coding")
  const top = models.filter((m) => m.scores.coding).sort((a, b) => b.scores.coding!.value - a.scores.coding!.value).slice(0, 4)
  if (!coding || top.length === 0) return null
  return (
    <section aria-labelledby="ledger-box" className="box blk" style={order(20)}>
      <h2 id="ledger-box" className="masthead text-[1.7rem] leading-none">The Ledger</h2>
      <p className="mt-1.5 text-[0.8125rem] leading-snug text-[var(--muted)]">
        Coding scores as each lab reports them ({coding.benchmark_name}), and the price per 1M tokens out
      </p>
      <table className="mt-2 w-full text-[0.84rem] font-medium tabular-nums [&_:is(td,th)]:border-b [&_:is(td,th)]:border-[var(--border)] [&_:is(td,th)]:py-2">
        <thead className="text-xs text-[var(--muted)]">
          <tr>
            <th scope="col" className="text-left font-medium">Model</th>
            <th scope="col" className="text-right font-medium">Coding</th>
            <th scope="col" className="pl-2 text-right font-medium">Price</th>
          </tr>
        </thead>
        <tbody>
          {top.map((m) => (
            <tr key={m.slug}>
              <th scope="row" className="text-left font-medium leading-tight">{m.name}</th>
              <td className="text-right">{m.scores.coding!.value}{coding.unit}</td>
              <td className="pl-2 text-right">{money(m.price_out_per_m)}</td>
            </tr>
          ))}
        </tbody>
      </table>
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
              {b.from_publisher && <span className="mt-0.5 block text-xs text-[var(--muted)]">From our publisher</span>}
            </Link>
          </li>
        ))}
      </ul>
      <Link href="/builders" className={MORE}>Meet the builders</Link>
    </section>
  )
}
