import type { Metadata } from "next"
import { site } from "@/site.config"

export const metadata: Metadata = { title: "Privacy", alternates: { canonical: "/privacy" } }

export default function Privacy() {
  return (
    <article className="mx-auto max-w-2xl px-6 py-20 space-y-4 text-[var(--muted)]">
      <h1 className="text-3xl font-semibold text-[var(--text)]">Privacy</h1>
      <p>{site.name} doesn&apos;t ask for an account. Anything you enter stays in your browser.</p>
      <p>
        We use Google Analytics to count visits and which steps people use. It receives page addresses
        without query strings and a few labeled events. It never receives what you type.
      </p>
    </article>
  )
}
