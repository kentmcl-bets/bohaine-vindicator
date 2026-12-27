import type { Metadata } from "next"
import { site } from "@/site.config"
import { getBuilders } from "@/lib/content"
import { BuilderCard } from "../_components/BuilderCard"
import { SiteHeader } from "../_components/Masthead"

export const metadata: Metadata = {
  title: "Builders of Bohaine",
  description: "Builders of Bohaine: things people are building by directing AI.",
  alternates: { canonical: "/builders" },
}

export default function BuildersIndex() {
  const builders = getBuilders()
  return (
    <>
      <SiteHeader />
      <div className="mx-auto max-w-3xl px-5 sm:px-8">
        <p className="mt-10 sm:mt-14 smallcaps text-xs text-[var(--accent)]">Spotlight</p>
        <h1 className="mt-3 text-3xl sm:text-5xl headline">Builders of Bohaine</h1>
        <p className="read mt-4 text-lg sm:text-xl text-[var(--muted)] leading-snug max-w-[50ch]">
          Things people are building by directing AI: what they made, who it&apos;s for, and what they built it with.
        </p>
        {builders.length === 0 ? (
          <p className="mt-12 border-t border-[var(--text)] pt-6 text-[var(--muted)]">The first builder is on the presses.</p>
        ) : (
          <ol className="mt-12 border-t border-[var(--text)] divide-y divide-[var(--border)] border-b border-b-[var(--border)]">
            {builders.map((b) => (
              <li key={b.slug}>
                <BuilderCard builder={b} where="builder" />
              </li>
            ))}
          </ol>
        )}
        <div className="mt-12">
          <h2 className="smallcaps text-xs text-[var(--text)]">Put your project forward</h2>
          <p className="mt-2 text-[0.95rem] text-[var(--muted)] leading-relaxed">
            Built something by directing AI?{" "}
            <a href={site.contactForm} target="_blank" rel="noopener" data-track="cta_click" data-where="contact" className="link">
              Tell the editor about it
            </a>
            . Features are chosen on their merits, and nobody pays to be in.
          </p>
        </div>
      </div>
    </>
  )
}
