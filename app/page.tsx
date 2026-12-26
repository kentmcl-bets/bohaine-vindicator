import type { Metadata } from "next"
import { site } from "@/site.config"
import { CtaButton } from "./_components/CtaButton"

// Every page sets its own canonical (the layout sets none, so new pages never point at home by mistake)
export const metadata: Metadata = { alternates: { canonical: "/" } }

/** Placeholder home. Replace with the bet's one sharp tool or page. */
export default function Home() {
  return (
    <div className="soft-gradient">
      <section className="mx-auto max-w-3xl px-6 pt-24 pb-20 text-center">
        <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight">
          {site.name}
          <span className="block gradient-text">{site.tagline}</span>
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-lg text-[var(--muted)]">{site.description}</p>
        <div className="mt-10">
          <CtaButton href="#start" where="hero">Get started</CtaButton>
        </div>
      </section>
      <section id="start" className="mx-auto max-w-3xl px-6 pb-24">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 shadow-sm">
          <p className="text-[var(--muted)]">The core tool goes here.</p>
        </div>
      </section>
    </div>
  )
}
