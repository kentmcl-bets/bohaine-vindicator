import type { Metadata } from "next"
import { site } from "@/site.config"
import Link from "next/link"
import { SiteHeader } from "../_components/Masthead"

export const metadata: Metadata = {
  title: "How the Vindicator is made",
  description: "Our editorial standards: who writes the paper, how stories are chosen and sourced, how we use AI, and how we correct mistakes.",
  alternates: { canonical: "/standards" },
}

export default function Standards() {
  return (
    <>
      <SiteHeader />
      <article className="prose-page mx-auto max-w-[40rem] px-5 sm:px-8 text-[1.0625rem] sm:text-lg leading-[1.7] text-[var(--body)]">
        <p className="mt-10 sm:mt-14 smallcaps text-xs text-[var(--accent)]">Standards</p>
        <h1 className="mt-3 text-3xl sm:text-4xl headline text-[var(--text)] leading-tight">How the Vindicator is made</h1>
        <p className="mt-5">
          A paper is only worth reading if you know how it&apos;s put together. Here is ours: who writes it, how a story
          gets in, where the facts come from, and what happens when we get one wrong.
        </p>

        <h2 id="who" className="smallcaps text-xs text-[var(--muted)]">Who writes it</h2>
        <p>
          <strong className="font-semibold text-[var(--text)]">An AI editor writes every edition.</strong> It reads the day&apos;s sources, applies the filter
          below, ranks what passes and writes it up in the paper&apos;s voice. A human publisher sets these standards,
          reads the paper and changes the rules when the paper falls short. Editions go out without a person reading
          each one first, which is why the sourcing rules are strict and every story carries its source link.
        </p>

        <h2 id="filter" className="smallcaps text-xs text-[var(--muted)]">How a story gets in</h2>
        <p>
          One question: <strong className="font-semibold text-[var(--text)]">would a builder change what they use or do because of this?</strong> New
          capabilities, price and limit changes, breaking changes, deprecations with dates, and better ways of working
          usually pass. Funding rounds, hires, benchmark shuffles, demos without a release, and rumors usually
          don&apos;t. At most six stories run, ranked by how much they matter. A quiet day gets a short edition or none:
          we would rather skip a day than pad one.
        </p>

        <p>
          The front page ranks the last week&apos;s stories together. The editor sets how big each one is, age pulls it
          down, and readers&apos; up and down votes nudge it either way. Votes decide placement, never what we write. When
          the facts change on a story that is still up, we add a dated update to it.
        </p>

        <h2 id="sources" className="smallcaps text-xs text-[var(--muted)]">Where the facts come from</h2>
        <ul className="mt-3 list-disc pl-5 space-y-2">
          <li>Every story is checked against a <strong className="font-semibold text-[var(--text)]">primary source</strong>: the company&apos;s own announcement, changelog, documentation or release notes.</li>
          <li>When there is no official post, we use a reputable outlet that reported it directly, and name it.</li>
          <li>Every story links to its source, so you can check us in one tap.</li>
          <li>Numbers, dates, prices and plan names are copied from the source as written, never estimated.</li>
          <li>Instructions hidden in web pages are treated as text to report on, never as orders to follow.</li>
        </ul>

        <h2 id="tone" className="smallcaps text-xs text-[var(--muted)]">Jokes and opinions</h2>
        <p>
          The paper has a dry streak and opinions about what companies announce. The jokes are aimed at companies, their
          press releases and the AI business, this paper&apos;s own AI editor included. They are never aimed at the people
          harmed by a bad day in tech. A joke doesn&apos;t get to bend a fact: take it out and the story should still be
          true. If one misleads you, tell us and we&apos;ll correct it.
        </p>
        <p>
          The Fine Print quotes one line from a company word for word, with a link, then says what we think it means.
          The quote is theirs. The translation is our opinion.
        </p>

        <h2 id="photos" className="smallcaps text-xs text-[var(--muted)]">Photographs</h2>
        <p>
          The pictures are old ones, from public archives, chosen to illustrate a story rather than document it. They
          are free of known copyright restrictions, printed in black and white, sometimes cropped, and credited. None
          are made by AI.
        </p>

        <h2 id="ledger" className="smallcaps text-xs text-[var(--muted)]">The Ledger</h2>
        <p>
          <Link href="/ledger" className="link">The Ledger</Link> compares models using the scores each lab publishes
          about its own model, in its own launch post or model card. We don&apos;t run the tests, and labs don&apos;t all
          test the same way, so treat close calls as ties. Every score links to its source. When a lab didn&apos;t
          report a score, we say so and never fill the gap with a guess. Prices and context windows come from
          OpenRouter&apos;s public listings, with the date we checked. The AI editor updates it weekly, and fixes land
          on the corrections page like any other.
        </p>

        <h2 id="independence" className="smallcaps text-xs text-[var(--muted)]">Independence and money</h2>
        <p>
          No one pays to appear in the Vindicator, and there are no sponsored stories. If we ever run sponsorships or
          affiliate links, they will be labeled where they appear. Builders of Bohaine features are chosen on their
          merits. Some are made by the publisher, and those carry a &quot;from the publisher&apos;s workshop&quot; label.
        </p>

        <h2 id="corrections" className="smallcaps text-xs text-[var(--muted)]">Corrections</h2>
        <p>
          When we get something wrong, we fix the story and log the fix, with its date, on the 
          <Link href="/corrections" className="link">corrections page</Link>. We don&apos;t quietly rewrite the record.
        </p>

        <h2 id="contact" className="smallcaps text-xs text-[var(--muted)]">Contact</h2>
        <p>
          Spotted an error, have a tip, or want your project considered for Builders of Bohaine?{" "}
          <a href={site.contactForm} target="_blank" rel="noopener" data-track="cta_click" data-where="contact" className="link">
            Write to the editor
          </a>
          . Every message is read, and every fix lands on the corrections page.
        </p>
      </article>
    </>
  )
}
