import type { Metadata } from "next"
import { site } from "@/site.config"
import { SiteHeader } from "../_components/Masthead"

export const metadata: Metadata = { title: "Privacy", alternates: { canonical: "/privacy" } }

export default function Privacy() {
  return (
    <>
      <SiteHeader />
      <article className="mx-auto max-w-[40rem] px-5 sm:px-8 pt-12 space-y-4 text-[1.0625rem] leading-relaxed text-[var(--muted)]">
        <h1 className="text-3xl font-semibold tracking-tight text-[var(--text)]">Privacy</h1>
        <p>{site.name} has no accounts, no sign-up and no comments. There is nothing to type in.</p>
        <p>
          We use Google Analytics to count visits and a few labeled events, such as reaching the end of an edition,
          tapping Share or following a source link. It receives page addresses cut to the site and path (no query
          strings), and never the text of what you read or the links you follow.
        </p>
        <p>The RSS feed is a plain file; your feed reader fetches it without any tracking from us.</p>
      </article>
    </>
  )
}
