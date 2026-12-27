import type { Metadata } from "next"
import Link from "next/link"
import { getBuildersUsing, getCatalog, getLedgerModel, getMentions, KIND_LABEL, KINDS } from "@/lib/content"
import { SiteHeader } from "../_components/Masthead"

export const metadata: Metadata = {
  title: "Catalog",
  description: "The models, tools, labs and techniques the Vindicator has covered, with every mention.",
  alternates: { canonical: "/catalog" },
}

export default function CatalogIndex() {
  const all = getCatalog()
  return (
    <>
      <SiteHeader />
      <div className="mx-auto max-w-3xl px-5 sm:px-8">
        <h1 className="mt-10 sm:mt-14 text-3xl sm:text-4xl headline">The catalog</h1>
        <p className="read mt-3 text-lg text-[var(--muted)] max-w-[60ch]">
          Every model, tool, lab and technique the paper has covered. Open one to see each mention across editions and the builders made with it.
        </p>
        {all.length === 0 && <p className="mt-10 text-[var(--muted)]">Nothing catalogued yet.</p>}
        {KINDS.map((kind) => {
          const entries = all.filter((c) => c.kind === kind)
          if (!entries.length) return null
          return (
            <section key={kind} aria-labelledby={`k-${kind}`} className="mt-12">
              <h2 id={`k-${kind}`} className="smallcaps text-xs text-[var(--accent)] border-b border-[var(--text)] pb-2">
                {KIND_LABEL[kind]}
              </h2>
              <ul>
                {entries.map((c) => {
                  const n = getMentions(c.slug).length
                  const nb = getBuildersUsing(c.slug).length
                  const count = [
                    n ? `${n} ${n === 1 ? "mention" : "mentions"}` : "",
                    nb ? `${nb} ${nb === 1 ? "builder" : "builders"}` : "",
                  ].filter(Boolean).join(" · ") || (getLedgerModel(c.slug) ? "In the Ledger" : "")
                  return (
                    <li key={c.slug} className="border-b border-[var(--border)]">
                      <Link href={`/catalog/${c.slug}`} data-track="bet_start" data-where="catalog" className="group flex items-baseline justify-between gap-4 py-4">
                        <span>
                          <span className="block text-lg font-semibold tracking-tight group-hover:underline underline-offset-4 decoration-1">{c.name}</span>
                          <span className="mt-1 block text-[0.95rem] text-[var(--muted)] leading-snug">{c.one_liner}</span>
                        </span>
                        <span className="shrink-0 text-sm tabular-nums text-[var(--muted)]">{count}</span>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </section>
          )
        })}
      </div>
    </>
  )
}
