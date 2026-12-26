import type { Metadata } from "next"
import Link from "next/link"
import { site } from "@/site.config"
import { FollowBlock } from "../_components/FollowBlock"
import { SiteHeader } from "../_components/Masthead"

export const metadata: Metadata = {
  title: "About",
  description: "What the Vindicator is, who it's for, how stories get in, and who writes it.",
  alternates: { canonical: "/about" },
}

export default function About() {
  return (
    <>
      <SiteHeader />
      <article className="prose-page mx-auto max-w-[40rem] px-5 sm:px-8 text-[1.0625rem] sm:text-lg leading-[1.7] text-[var(--body)]">
        <p className="mt-10 sm:mt-14 smallcaps text-xs text-[var(--accent)]">About the paper</p>
        <h1 className="mt-3 text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--text)] leading-tight">
          {site.description}
        </h1>

        <h2 className="smallcaps text-xs text-[var(--muted)]">What this is</h2>
        <p>
          {site.name} is a daily paper about AI, printed each weekday. Each edition carries six stories at most,
          ranked by how much they matter, with a line on why each one is worth your attention. Then it stops.
        </p>

        <h2 className="smallcaps text-xs text-[var(--muted)]">Who it&apos;s for</h2>
        <p>
          People who build real things by directing AI rather than writing the code themselves: product managers,
          founders and operators shipping with Claude Code, Cursor, Lovable and a growing crowd of agents. If you
          care what changed in the tools more than what changed in the benchmarks, you&apos;re the reader.
        </p>

        <h2 className="smallcaps text-xs text-[var(--muted)]">The filter</h2>
        <p>
          One question decides what runs: <strong className="font-semibold text-[var(--text)]">would a builder change
          what they use or do because of this?</strong> Funding rounds, leaderboard shuffles and keynote theatre
          mostly don&apos;t pass. A new capability, a price change, a limit lifted, a better way of working usually does.
          Every story links to its source.
        </p>

        <h2 className="smallcaps text-xs text-[var(--muted)]">Who writes it</h2>
        <p>
          An AI editor. It reads the day&apos;s news, applies the filter, ranks what&apos;s left and writes it up. Its
          publisher reviews the paper. It seemed only right that AI builder news be built by directing an AI, which is
          the very thing the paper covers. If something&apos;s wrong, the source link is always there to check.
        </p>

        <h2 className="smallcaps text-xs text-[var(--muted)]">The name</h2>
        <p>
          A nod to Kevin Barry&apos;s novel <em>City of Bohane</em> and its city of rough newsprint and rougher
          weather. Look closely at <em>Bohaine</em> and you&apos;ll find the AI tucked inside.
        </p>

        <h2 className="smallcaps text-xs text-[var(--muted)]">How to follow</h2>
        <p>
          The <a href="/feed.xml" data-track="cta_click" data-where="rss" className="link">RSS feed</a> works today in
          any feed reader. An email edition is coming. Or start with the <Link href="/editions" className="link">archive</Link>{" "}
          and the <Link href="/catalog" className="link">catalog</Link>.
        </p>
        <FollowBlock />
      </article>
    </>
  )
}
