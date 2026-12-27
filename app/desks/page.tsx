import type { Metadata } from "next"
import Link from "next/link"
import { DESK_DESCRIPTION, DESK_LABEL, DESKS, getDeskItems } from "@/lib/content"
import { SiteHeader } from "../_components/Masthead"

export const metadata: Metadata = {
  title: "The desks",
  description: "The Vindicator's four desks: App Builders, The Agents' Desk, The Workbench and Models.",
  alternates: { canonical: "/desks" },
}

export default function DesksIndex() {
  return (
    <>
      <SiteHeader />
      <div className="mx-auto max-w-3xl px-5 sm:px-8">
        <h1 className="mt-10 sm:mt-14 text-3xl sm:text-4xl headline">The desks</h1>
        <p className="read mt-3 text-lg text-[var(--muted)] max-w-[60ch]">
          Every story runs on one of four desks. Open a desk to read everything it has filed, newest first.
        </p>
        <ul className="mt-10 border-t border-[var(--text)]">
          {DESKS.map((desk) => {
            const n = getDeskItems(desk).length
            return (
              <li key={desk} className="border-b border-[var(--border)]">
                <Link href={`/desks/${desk}`} className="group block py-6">
                  <span className="flex items-baseline justify-between gap-4">
                    <span className="text-xl sm:text-2xl headline leading-snug group-hover:underline underline-offset-4 decoration-1">
                      {DESK_LABEL[desk]}
                    </span>
                    <span className="shrink-0 text-sm tabular-nums text-[var(--muted)]">
                      {n} {n === 1 ? "story" : "stories"}
                    </span>
                  </span>
                  <span className="mt-2 block text-[0.95rem] sm:text-base text-[var(--muted)] leading-relaxed max-w-[62ch]">
                    {DESK_DESCRIPTION[desk]}
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </>
  )
}
