import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { DESK_DESCRIPTION, DESK_LABEL, DESKS, formatDate, getDeskItems, isDesk } from "@/lib/content"
import { SiteHeader } from "../../_components/Masthead"

export const dynamicParams = false

export function generateStaticParams() {
  return DESKS.map((desk) => ({ desk }))
}

type Props = { params: Promise<{ desk: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { desk } = await params
  if (!isDesk(desk)) return {}
  // Renders "The Agents' Desk | The Bohaine Vindicator" via the layout title template
  return { title: DESK_LABEL[desk], description: DESK_DESCRIPTION[desk], alternates: { canonical: `/desks/${desk}` } }
}

export default async function DeskPage({ params }: Props) {
  const { desk } = await params
  if (!isDesk(desk)) notFound()
  const items = getDeskItems(desk)
  return (
    <>
      <SiteHeader />
      <div className="mx-auto max-w-3xl px-5 sm:px-8">
        <p className="mt-10 sm:mt-14 smallcaps text-xs text-[var(--muted)]">
          <Link href="/desks" className="hover:text-[var(--text)]">Desks</Link>
        </p>
        <h1 className="mt-3 text-3xl sm:text-5xl headline">{DESK_LABEL[desk]}</h1>
        <p className="read mt-4 text-lg text-[var(--muted)] leading-relaxed max-w-[60ch]">{DESK_DESCRIPTION[desk]}</p>

        <h2 className="mt-12 smallcaps text-xs text-[var(--accent)] border-b border-[var(--text)] pb-2">
          From the desk · {items.length} {items.length === 1 ? "story" : "stories"}
        </h2>
        {items.length === 0 ? (
          <p className="mt-6 text-[var(--muted)]">Nothing filed yet. The first story is on the presses.</p>
        ) : (
          <ol>
            {items.map(({ edition, item }) => (
              <li key={`${edition.date}-${item.slug}`} className="border-b border-[var(--border)]">
                <Link href={`/editions/${edition.date}#${item.slug}`} data-track="bet_start" data-where="desk" className="group block py-5">
                  <p className="smallcaps text-[0.7rem] text-[var(--muted)]">
                    <time dateTime={edition.date}>{formatDate(edition.date, "short")}</time> <span aria-hidden>·</span> No. {edition.number}
                  </p>
                  <h3 className="mt-1.5 text-lg headline leading-snug group-hover:underline underline-offset-4 decoration-1">{item.title}</h3>
                  <p className="mt-1.5 text-[0.95rem] text-[var(--muted)] leading-relaxed">{item.why}</p>
                </Link>
              </li>
            ))}
          </ol>
        )}
        <p className="mt-10 text-sm text-[var(--muted)]">
          Other desks:{" "}
          {DESKS.filter((d) => d !== desk).map((d, i) => (
            <span key={d}>
              {i > 0 && <span aria-hidden> · </span>}
              <Link href={`/desks/${d}`} className="link">{DESK_LABEL[d]}</Link>
            </span>
          ))}
        </p>
      </div>
    </>
  )
}
