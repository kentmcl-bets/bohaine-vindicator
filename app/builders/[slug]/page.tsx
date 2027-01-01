import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { formatDate, getBuilder, getBuilders, getCatalogEntryAny } from "@/lib/content"
import { StatusPill } from "../../_components/BuilderCard"
import { BuilderShot } from "../../_components/BuilderShot"
import { SiteHeader } from "../../_components/Masthead"
import { Rich } from "../../_components/Rich"

export const dynamicParams = false

export function generateStaticParams() {
  return getBuilders().map((b) => ({ slug: b.slug }))
}

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const b = getBuilder(slug)
  if (!b) return {}
  return { title: b.name, description: b.one_liner, alternates: { canonical: `/builders/${b.slug}` } }
}

const host = (u: string) => u.replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/.*$/, "")

export default async function BuilderPage({ params }: Props) {
  const { slug } = await params
  const b = getBuilder(slug)
  if (!b) notFound()
  const tools = b.built_with.map((s) => getCatalogEntryAny(s)).filter((c) => c !== undefined)
  return (
    <>
      <SiteHeader />
      <article className="mx-auto max-w-[40rem] px-5 sm:px-8">
        {b.sample && (
          <p className="mt-6 rounded-lg bg-amber-50 px-4 py-2 text-sm text-amber-900">
            Sample builder: placeholder copy for checking the layout. Hidden once the paper launches.
          </p>
        )}
        <p className="mt-10 sm:mt-14 smallcaps text-xs text-[var(--muted)]">
          <Link href="/builders" className="hover:text-[var(--text)]">Builders of Bohaine</Link>
        </p>
        <h1 className="mt-3 text-3xl sm:text-5xl headline leading-tight">{b.name}</h1>
        <p className="read mt-4 text-lg sm:text-xl text-[var(--muted)] leading-snug text-pretty">{b.one_liner}</p>
        {b.image && <BuilderShot image={b.image} sizes="(min-width: 640px) 576px, 100vw" className="mt-6" />}

        <dl className="mt-6 grid grid-cols-[auto_1fr] items-baseline gap-x-5 gap-y-2.5 border-y border-[var(--border)] py-4 text-[0.95rem]">
          <dt className="smallcaps text-[0.7rem] text-[var(--muted)]">For</dt>
          <dd className="text-[var(--body)]">{b.audience}</dd>
          <dt className="smallcaps text-[0.7rem] text-[var(--muted)]">Status</dt>
          <dd><StatusPill status={b.status} /></dd>
          <dt className="smallcaps text-[0.7rem] text-[var(--muted)]">Featured</dt>
          <dd className="text-[var(--body)]"><time dateTime={b.featured}>{formatDate(b.featured)}</time></dd>
        </dl>

        <p className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2">
          <a
            href={b.url}
            target="_blank"
            rel="noopener"
            data-track="cta_click"
            data-where="builder"
            className="inline-flex items-center gap-2 rounded-[3px] bg-[var(--accent)] px-5 py-2.5 text-[0.95rem] font-medium text-white transition hover:bg-[var(--accent-hover)]"
          >
            Visit {b.name}
            <svg aria-hidden width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M7 17 17 7" /><path d="M8 7h9v9" />
            </svg>
          </a>
          <span className="text-sm text-[var(--muted)]">{host(b.url)}</span>
        </p>

        {b.from_publisher && (
          <p className="mt-5 text-sm text-[var(--muted)]">
            From the publisher&apos;s workshop: built by the person who runs the Vindicator.
          </p>
        )}

        <div className="read mt-8 space-y-4 text-[1.0625rem] sm:text-lg leading-[1.7] text-[var(--body)]">
          <Rich text={b.story} />
        </div>

        {tools.length > 0 && (
          <section aria-labelledby="built-with" className="mt-10 border-t border-[var(--border)] pt-5">
            <h2 id="built-with" className="smallcaps text-xs text-[var(--muted)]">Built with</h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {tools.map((c) => (
                <li key={c.slug}>
                  <Link
                    href={`/catalog/${c.slug}`}
                    className="inline-block rounded-[2px] border border-[var(--border)] px-3 py-1 text-sm text-[var(--muted)] hover:border-[var(--text)] hover:text-[var(--text)]"
                  >
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <p className="mt-12 text-sm">
          <Link href="/builders" className="link">← All builders</Link>
        </p>
      </article>
    </>
  )
}
