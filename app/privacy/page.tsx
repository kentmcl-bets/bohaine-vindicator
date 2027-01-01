import type { Metadata } from "next"
import { site } from "@/site.config"
import { SiteHeader } from "../_components/Masthead"

export const metadata: Metadata = { title: "Privacy", alternates: { canonical: "/privacy" } }

export default function Privacy() {
  return (
    <>
      <SiteHeader />
      <article className="read mx-auto max-w-[40rem] px-5 sm:px-8 pt-12 space-y-4 text-[1.0625rem] leading-relaxed text-[var(--muted)]">
        <h1 className="text-3xl headline text-[var(--text)]">Privacy</h1>
        <p>{site.name} has no accounts, no sign-up and no comments.</p>
        <p>
          The one place to write to us is the{" "}
          <a href={site.contactForm} target="_blank" rel="noopener" className="link">Write to the Editor</a> form, which
          runs on Google Forms. What you send is used only to handle your message: checking a correction, reading a tip
          or considering a project. If you include an email address, it is used only to reply.
        </p>
        <p>
          We use Google Analytics to count visits and a few labeled events, such as opening a story, reaching the end of an edition,
          voting a story up or down, tapping Share, following a source link or picking models to compare in the Ledger. It receives page addresses cut to the site and path (no query
          strings), and never the text of what you read or the links you follow.
        </p>
        <p>The RSS feed is a plain file; your feed reader fetches it without any tracking from us.</p>
      </article>
    </>
  )
}
