import Link from "next/link"
import { site } from "@/site.config"

const NAV = [
  { href: "/editions", label: "Archive" },
  { href: "/ledger", label: "The Ledger" },
  { href: "/desks", label: "Desks" },
  { href: "/builders", label: "Builders" },
  { href: "/catalog", label: "Catalog" },
  { href: "/about", label: "About" },
]

function Nav() {
  return (
    <nav aria-label="Main" className="flex flex-wrap items-center gap-x-2.5 sm:gap-x-5 gap-y-1 text-[0.8125rem] sm:text-sm text-[var(--muted)]">
      {NAV.map((n) => (
        <Link key={n.href} href={n.href} className="hover:text-[var(--text)]">{n.label}</Link>
      ))}
    </nav>
  )
}

/** Front-page masthead: the paper's name large in the serif, then the folio rule. */
export function Masthead({ volume, number, date }: { volume?: string; number?: number; date?: string }) {
  return (
    <header className="mx-auto max-w-6xl px-5 sm:px-8 pt-6 sm:pt-10">
      <div className="flex justify-center sm:justify-end"><Nav /></div>
      <h1 className="masthead mt-6 sm:mt-8 text-center leading-[0.95] text-[clamp(2.15rem,9.6vw,5.75rem)]">
        <Link href="/" className="whitespace-nowrap">{site.name}</Link>
      </h1>
      <div className="mt-5 sm:mt-7 border-y border-[var(--text)] py-2 sm:py-2.5">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 smallcaps text-[0.7rem] sm:text-xs text-[var(--text)]">
          <span>{volume && number ? `Vol. ${volume}, No. ${number}` : "Vol. I"}</span>
          <span className="hidden sm:inline">{site.tagline}</span>
          <span>{date ?? site.tagline}</span>
        </div>
      </div>
    </header>
  )
}

/** Inside pages: the name small on the left, nav on the right, one thin rule. */
export function SiteHeader() {
  return (
    <header className="mx-auto max-w-6xl px-5 sm:px-8 pt-5 sm:pt-8">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-b border-[var(--text)] pb-3">
        <Link href="/" className="masthead text-[1.6rem] sm:text-3xl leading-none whitespace-nowrap">{site.name}</Link>
        <Nav />
      </div>
    </header>
  )
}
