import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { formatDate, getCatalog, getCatalogEntry, getMentions, KIND_LABEL } from "@/lib/content"
import { SiteHeader } from "../../_components/Masthead"

export const dynamicParams = false

export function generateStaticParams() {
  return getCatalog().map((c) => ({ slug: c.slug }))
}

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const c = getCatalogEntry(slug)
  if (!c) return {}
  return { title: c.name, description: c.one_liner, alternates: { canonical: `/catalog/${c.slug}` } }
}

const SINGULAR = { model: "Model", tool: "Tool", lab: "Lab", technique: "Technique" } as const

export default async function CatalogEntryPage({ params }: Props) {
  const { slug } = await params
  const c = getCatalogEntry(slug)
  if (!c) notFound()
  const mentions = getMentions(c.slug)
  return (
    <>
      <SiteHeader />
      <div className="mx-auto max-w-3xl px-5 sm:px-8">
        <p className="mt-10 sm:mt-14 smallcaps text-xs text-[var(--muted)]">
          <Link href="/catalog" className="hover:text-[var(--text)]">Catalog</Link> <span aria-hidden>/</span>{" "}
          <span className="text-[var(--accent)]">{KIND_LABEL[c.kind]}</span>
        </p>
        <h1 className="mt-3 text-3xl sm:text-5xl font-semibold tracking-tight">{c.name}</h1>
        <p className="mt-4 text-lg sm:text-xl text-[var(--muted)] leading-snug max-w-[55ch]">{c.one_liner}</p>
        <p className="mt-5 text-sm">
          <span className="text-[var(--muted)]">{SINGULAR[c.kind]} · </span>
          <a href={c.url} target="_blank" rel="noopener" data-track="cta_click" data-where="source" className="link">
            {c.url.replace(/^https?:\/\//, "").replace(/\/$/, "")}
          </a>
        </p>

        <h2 className="mt-12 smallcaps text-xs text-[var(--accent)] border-b border-[var(--text)] pb-2">
          In the Vindicator · {mentions.length} {mentions.length === 1 ? "mention" : "mentions"}
        </h2>
        <ol>
          {mentions.map(({ edition, item }) => (
            <li key={`${edition.date}-${item.slug}`} className="border-b border-[var(--border)]">
              <Link href={`/editions/${edition.date}#${item.slug}`} data-track="bet_start" data-where="catalog" className="group block py-5">
                <p className="smallcaps text-[0.7rem] text-[var(--muted)]">
                  <time dateTime={edition.date}>{formatDate(edition.date, "short")}</time> <span aria-hidden>·</span> No. {edition.number}
                </p>
                <h3 className="mt-1.5 text-lg font-semibold tracking-tight leading-snug group-hover:underline underline-offset-4 decoration-1">{item.title}</h3>
                <p className="mt-1.5 text-[0.95rem] text-[var(--muted)] leading-relaxed">{item.why}</p>
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </>
  )
}
