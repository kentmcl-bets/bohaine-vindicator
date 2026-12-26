import type { Metadata } from "next"
import Link from "next/link"
import { site } from "@/site.config"
import { DESK_DESCRIPTION, DESK_LABEL, DESKS } from "@/lib/content"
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
        <h1 className="mt-3 text-3xl sm:text-4xl headline text-[var(--text)] leading-tight">
          {site.description}
        </h1>

        <aside className="mt-8 border-l-2 border-[var(--accent)] pl-4">
          <p className="smallcaps text-[0.7rem] text-[var(--muted)]">From the editor</p>
          <p className="mt-2 headline text-xl leading-snug text-[var(--text)]">
            Every week brings a hundred AI announcements and maybe five that change what you&apos;ll build on Monday. This
            paper prints the five, tells you why, and gets out of your way.
          </p>
        </aside>

        <h2 className="smallcaps text-xs text-[var(--muted)]">What this is</h2>
        <p>
          {site.name} is a paper about AI, printed on weekdays when the news earns it; a quiet day gets a short edition or none. Each edition carries six stories at most,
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

        <h2 className="smallcaps text-xs text-[var(--muted)]">The four desks</h2>
        <p>Every story runs on one of four desks, so you can read only the part of the beat you work in.</p>
        <dl className="mt-4 divide-y divide-[var(--border)] border-y border-[var(--border)]">
          {DESKS.map((d) => (
            <div key={d} className="py-4">
              <dt>
                <Link href={`/desks/${d}`} className="headline text-xl text-[var(--text)] hover:underline underline-offset-4 decoration-1">
                  {DESK_LABEL[d]}
                </Link>
              </dt>
              <dd className="mt-1 text-[0.95rem] sm:text-base leading-relaxed text-[var(--muted)]">{DESK_DESCRIPTION[d]}</dd>
            </div>
          ))}
        </dl>

        <h2 className="smallcaps text-xs text-[var(--muted)]">The Long View</h2>
        <p>
          A weekly column that steps back from the day&apos;s news to ask what the week added up to for builders.{" "}
          <span className="text-[var(--muted)]">Coming soon.</span>
        </p>

        <h2 className="smallcaps text-xs text-[var(--muted)]">Builders of Bohaine</h2>
        <p>
          A spotlight on things people are building by directing AI: what they made, who it&apos;s for and which
          tools did the work. <Link href="/builders" className="link">Meet the builders</Link>. Submissions open soon.
        </p>

        <h2 className="smallcaps text-xs text-[var(--muted)]">Who writes it</h2>
        <p>
          An AI editor. It reads the day&apos;s news, applies the filter, ranks what&apos;s left and writes it up. A human
          publisher sets the rules and reads the paper. It seemed only right that AI builder news be built by directing
          an AI, which is the very thing the paper covers. The full rules, from sourcing to corrections, are on{" "}
          <Link href="/standards" className="link">how the Vindicator is made</Link>.
        </p>

        <h2 className="smallcaps text-xs text-[var(--muted)]">The name</h2>
        <p>
          A nod to Kevin Barry&apos;s novel <em>City of Bohane</em> and its city of rough newsprint and rougher
          weather. Look closely at <em>Bohaine</em> and you&apos;ll find the AI tucked inside.
        </p>

        <h2 className="smallcaps text-xs text-[var(--muted)]">How to follow</h2>
        <p>
          The <a href="/feed.xml" data-track="cta_click" data-where="rss" className="link">RSS feed</a> works today in
          any feed reader. An email edition is coming. Or start with the <Link href="/editions" className="link">archive</Link>,{" "}
          the <Link href="/desks" className="link">desks</Link> and the{" "}
          <Link href="/catalog" className="link">catalog</Link>.
        </p>
        <FollowBlock />
      </article>
    </>
  )
}
