import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"
import { site } from "@/site.config"
import { formatDate, getCatalogEntryAny, getLedger } from "@/lib/content"
import { defaultSelection } from "@/lib/ledger"
import { SiteHeader } from "../_components/Masthead"
import { LedgerChart, LedgerFromUrl } from "./LedgerChart"
import { LedgerTable } from "./LedgerTable"

const title = "The Ledger: AI models compared"
const description = "The models builders are choosing between, compared on coding, agents, science, value and context. Every score links to its source. Updated weekly."

export const metadata: Metadata = {
  title,
  description,
  // One canonical for every ?m= selection
  alternates: { canonical: "/ledger" },
  // A page-level openGraph replaces the layout's, site image included, so name the image again
  openGraph: {
    type: "website",
    siteName: site.name,
    locale: "en_US",
    title,
    description,
    url: "/ledger",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: site.name }],
  },
}

const H2 = "smallcaps text-xs text-[var(--accent)] border-b border-[var(--text)] pb-2"
const STRONG = "font-semibold text-[var(--text)]"

export default function LedgerPage() {
  const ledger = getLedger()
  const { axes, models, updated } = ledger
  const labNames = Object.fromEntries(models.map((m) => [m.lab, getCatalogEntryAny(m.lab)?.name ?? m.lab]))
  const defaults = defaultSelection(models)
  const chart = { models, axes, labNames, defaults }
  const factDates = [...new Set(models.map((m) => m.facts_as_of))].sort()
  const asOf =
    factDates.length === 1
      ? `as of ${formatDate(factDates[0], "short")}`
      : `checked between ${formatDate(factDates[0], "short")} and ${formatDate(factDates[factDates.length - 1], "short")}`

  return (
    <>
      <SiteHeader />
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <h1 className="mt-10 sm:mt-14 text-3xl sm:text-5xl headline">The Ledger</h1>
        <p className="read mt-3 max-w-[60ch] text-lg leading-snug text-[var(--muted)] sm:text-xl">
          The models builders are choosing between, on five things that matter. Updated weekly.
        </p>
        <p className="mt-3 text-sm text-[var(--muted)]">
          Last updated <time dateTime={updated}>{formatDate(updated, "short")}</time>.{" "}
          <a href="#how" className="link">How it works</a>
        </p>

        <section aria-label="Compare models" className="mt-8 sm:mt-10">
          {/* The static HTML carries the default comparison; ?m= is read in the browser */}
          <Suspense fallback={<LedgerChart {...chart} initial={defaults} />}>
            <LedgerFromUrl {...chart} />
          </Suspense>
        </section>

        <section aria-labelledby="all-models" className="mt-14">
          <h2 id="all-models" className="smallcaps text-xs text-[var(--accent)] pb-2">
            Every model · {models.length}
          </h2>
          <p className="mb-5 text-sm text-[var(--muted)]">
            Every number links to its source.<span className="xl:hidden"> Swipe the table for more.</span>
          </p>
          <LedgerTable ledger={ledger} labNames={labNames} />
        </section>

        <section aria-labelledby="how" className="mt-14 max-w-[42rem] text-[0.95rem] leading-relaxed text-[var(--body)]">
          <h2 id="how" className={H2}>How the Ledger works</h2>
          <ul className="mt-4 list-disc space-y-2.5 pl-5">
            <li>
              <strong className={STRONG}>Labs grade their own homework.</strong> Coding, Agents and Science are the scores each lab reports for its own
              model, under its own setup. Treat close calls as ties.
            </li>
            <li>
              <strong className={STRONG}>&quot;Not reported&quot; means just that.</strong> The lab didn&apos;t publish that score. It isn&apos;t a zero, and we
              don&apos;t guess.
            </li>
            {axes.map((a) => (
              <li key={a.key}>
                <strong className={STRONG}>{a.label}: {a.benchmark_name}.</strong> {a.what}
              </li>
            ))}
            <li>
              <strong className={STRONG}>Value: blended price.</strong> Three parts input to one part output, per 1M tokens. Cheaper sits farther out.
            </li>
            <li>
              <strong className={STRONG}>Context: the context window.</strong> How much the model can take in at once.
            </li>
            <li>
              Prices and context windows come from{" "}
              <a href="https://openrouter.ai/models" target="_blank" rel="noopener" data-track="cta_click" data-where="source" className="link">OpenRouter</a>, {asOf}. A
              model that isn&apos;t listed there links to its lab&apos;s own page. These are base rates: some models charge more for very long
              prompts, and open models can cost much less there than from the lab that made them.
            </li>
            <li>
              The AI editor updates the Ledger weekly. Mistakes we fix are logged on the{" "}
              <Link href="/corrections" className="link">corrections page</Link>, and the rules are in our <Link href="/standards#ledger" className="link">standards</Link>.
            </li>
          </ul>
        </section>
      </div>
    </>
  )
}
