import type { Metadata } from "next"
import Link from "next/link"
import { formatDate, getCorrections, getEdition } from "@/lib/content"
import { SiteHeader } from "../_components/Masthead"

export const metadata: Metadata = {
  title: "Corrections",
  description: "Every correction the Vindicator has made, with the date and what changed.",
  alternates: { canonical: "/corrections" },
}

export default function Corrections() {
  const list = getCorrections()
  return (
    <>
      <SiteHeader />
      <article className="prose-page mx-auto max-w-[40rem] px-5 sm:px-8 text-[1.0625rem] sm:text-lg leading-[1.7] text-[var(--body)]">
        <p className="mt-10 sm:mt-14 smallcaps text-xs text-[var(--accent)]">Corrections</p>
        <h1 className="mt-3 text-3xl sm:text-4xl headline text-[var(--text)] leading-tight">The record, set straight</h1>
        <p className="mt-5">
          When a story is wrong, we fix it and note the fix here: what changed, and when. How we work is on the{" "}
          <Link href="/standards" className="link">standards page</Link>.
        </p>
        {list.length === 0 ? (
          <p className="mt-10 border-t border-[var(--border)] pt-6 text-[var(--muted)]">No corrections yet.</p>
        ) : (
          <ol className="mt-10 divide-y divide-[var(--border)] border-y border-[var(--border)]">
            {list.map((c, i) => {
              const ed = getEdition(c.edition)
              return (
                <li key={i} className="py-5">
                  <p className="smallcaps text-[0.7rem] text-[var(--muted)]">{formatDate(c.date, "short")}</p>
                  <p className="mt-1">{c.note}</p>
                  {ed && (
                    <p className="mt-1 text-sm">
                      <Link href={`/editions/${ed.date}${c.item ? `#${c.item}` : ""}`} className="link">
                        No. {ed.number}, {formatDate(ed.date, "short")}
                      </Link>
                    </p>
                  )}
                </li>
              )
            })}
          </ol>
        )}
      </article>
    </>
  )
}
