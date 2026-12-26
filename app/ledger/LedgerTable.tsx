import Link from "next/link"
import type { ReactNode } from "react"
import { formatDate, getCatalogEntry, type Ledger, type LedgerModel } from "@/lib/content"
import { money, tokens } from "@/lib/ledger"

const TH = "px-3 pb-2.5 align-bottom font-semibold whitespace-nowrap xl:px-2 xl:whitespace-normal"
const TD = "px-3 whitespace-nowrap xl:px-2 xl:whitespace-normal"
const LINK =
  "inline-flex min-h-11 items-center underline decoration-dotted decoration-[var(--border-strong)] underline-offset-4 hover:text-[var(--accent)] hover:decoration-current"

function Source({ href, title, children }: { href: string; title: string; children: ReactNode }) {
  return (
    <a href={href} title={title} target="_blank" rel="noopener" data-track="cta_click" data-where="source" className={LINK}>
      {children}
    </a>
  )
}

/** Every model in the Ledger. Scrolls sideways on small screens with the model name pinned. */
export function LedgerTable({ ledger, labNames }: { ledger: Ledger; labNames: Record<string, string> }) {
  const { axes, models } = ledger
  const fact = (m: LedgerModel, text: string) => (
    <Source href={m.facts_source_url} title={`Source, as of ${formatDate(m.facts_as_of, "short")}`}>
      {text}
    </Source>
  )
  return (
    <div role="region" aria-labelledby="all-models" tabIndex={0} className="-mx-5 overflow-x-auto sm:mx-0">
      <table className="w-full border-separate border-spacing-0 text-sm text-[var(--body)] [&_tbody_:is(td,th)]:border-b [&_tbody_:is(td,th)]:border-[var(--border)] [&_thead_th]:border-b [&_thead_th]:border-[var(--text)]">
        <thead className="text-left text-xs text-[var(--muted)]">
          <tr>
            <th scope="col" className={`${TH} sticky left-0 z-10 bg-[var(--bg)] pl-5 sm:pl-0`}>Model</th>
            <th scope="col" className={TH}>Lab</th>
            <th scope="col" className={TH}>Released</th>
            {axes.map((a) => (
              <th key={a.key} scope="col" className={`${TH} text-right`}>
                {a.label}
                <span className="block font-normal">{a.benchmark_name}</span>
              </th>
            ))}
            <th scope="col" className={`${TH} text-right`}>
              Price in<span className="block font-normal">per 1M</span>
            </th>
            <th scope="col" className={`${TH} text-right`}>
              Price out<span className="block font-normal">per 1M</span>
            </th>
            <th scope="col" className={`${TH} text-right`}>
              Context<span className="block font-normal">tokens</span>
            </th>
            <th scope="col" className={TH}>Inputs</th>
            <th scope="col" className={TH}>Tools</th>
            <th scope="col" className={`${TH} pr-5 sm:pr-0`}>Open weights</th>
          </tr>
        </thead>
        <tbody>
          {models.map((m) => (
            <tr key={m.slug}>
              <th scope="row" className="sticky left-0 z-10 max-w-[9.5rem] border-r bg-[var(--bg)] pl-5 pr-3 text-left font-semibold leading-tight sm:max-w-none sm:pl-0 sm:whitespace-nowrap xl:border-r-0">
                <Link href={`/catalog/${m.slug}`} className="inline-flex min-h-11 items-center text-[var(--text)] underline-offset-4 hover:underline">
                  {m.name}
                </Link>
              </th>
              <td className={TD}>
                {getCatalogEntry(m.lab) ? (
                  <Link href={`/catalog/${m.lab}`} className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">{labNames[m.lab]}</Link>
                ) : (
                  labNames[m.lab]
                )}
              </td>
              <td className={`${TD} xl:whitespace-nowrap`}>
                <time dateTime={m.released}>{formatDate(m.released, "short")}</time>
              </td>
              {axes.map((a) => {
                const s = m.scores[a.key]
                return (
                  <td key={a.key} className={`${TD} text-right tabular-nums`}>
                    {s ? (
                      <Source href={s.source_url} title={s.setting}>{`${s.value}${a.unit}`}</Source>
                    ) : (
                      <span className="italic text-[var(--muted)]">not reported</span>
                    )}
                  </td>
                )
              })}
              <td className={`${TD} text-right tabular-nums`}>{fact(m, money(m.price_in_per_m))}</td>
              <td className={`${TD} text-right tabular-nums`}>{fact(m, money(m.price_out_per_m))}</td>
              <td className={`${TD} text-right tabular-nums`}>{fact(m, tokens(m.context_tokens))}</td>
              <td className={TD}>{fact(m, m.input_modalities.join(", "))}</td>
              <td className={TD}>{fact(m, m.tools ? "Yes" : "No")}</td>
              <td className={`${TD} pr-5 sm:pr-0`}>{fact(m, m.open_weights ? "Yes" : "No")}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
