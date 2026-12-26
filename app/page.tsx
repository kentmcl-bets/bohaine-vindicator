import type { Metadata } from "next"
import { site } from "@/site.config"

export const metadata: Metadata = { alternates: { canonical: "/" } }

/** Pre-launch placeholder (noindex until site.launched). Replaced by the front page in the v1 build. */
export default function Home() {
  return (
    <div className="soft-gradient">
      <section className="mx-auto max-w-3xl px-6 pt-28 pb-28 text-center">
        <p className="text-sm uppercase tracking-[0.2em] text-[var(--muted)]">{site.tagline}</p>
        <h1 className="mt-4 text-4xl sm:text-6xl font-semibold tracking-tight">{site.name}</h1>
        <p className="mx-auto mt-6 max-w-xl text-lg text-[var(--muted)]">{site.description}</p>
        <p className="mt-10 text-[var(--muted)]">First edition on the presses.</p>
      </section>
    </div>
  )
}
