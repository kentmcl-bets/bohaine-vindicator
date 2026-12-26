import type { Metadata } from "next"
import Link from "next/link"
import { formatDate, getEditions } from "@/lib/content"
import { SiteHeader } from "../_components/Masthead"

export const metadata: Metadata = {
  title: "Archive",
  description: "Every edition of The Bohaine Vindicator, newest first.",
  alternates: { canonical: "/editions" },
}

export default function Archive() {
  const editions = getEditions()
  return (
    <>
      <SiteHeader />
      <div className="mx-auto max-w-3xl px-5 sm:px-8">
        <h1 className="mt-10 sm:mt-14 text-3xl sm:text-4xl font-semibold tracking-tight">The archive</h1>
        <p className="mt-3 text-lg text-[var(--muted)]">Every edition, newest first.</p>
        {editions.length === 0 ? (
          <p className="mt-10 text-[var(--muted)]">No editions yet. The first one is on the presses.</p>
        ) : (
          <ol className="mt-10 border-t border-[var(--text)]">
            {editions.map((e) => (
              <li key={e.date} className="border-b border-[var(--border)]">
                <Link href={`/editions/${e.date}`} data-track="bet_start" data-where="archive" className="group block py-6">
                  <p className="smallcaps text-[0.7rem] text-[var(--muted)]">
                    No. {e.number} <span aria-hidden>·</span> <time dateTime={e.date}>{formatDate(e.date)}</time>
                  </p>
                  <h2 className="mt-2 text-xl sm:text-2xl font-semibold tracking-tight leading-snug text-balance group-hover:underline underline-offset-4 decoration-1">
                    {e.headline}
                  </h2>
                  <p className="mt-2 text-[var(--muted)] leading-relaxed">{e.dek}</p>
                </Link>
              </li>
            ))}
          </ol>
        )}
      </div>
    </>
  )
}
