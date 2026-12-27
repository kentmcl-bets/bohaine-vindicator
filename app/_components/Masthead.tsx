import Link from "next/link"
import { site } from "@/site.config"
import { Nav } from "./Nav"

/** Front-page masthead: the paper's name large in the serif, then the folio. */
export function Masthead({ volume, number, date }: { volume?: string; number?: number; date?: string }) {
  return (
    <header className="mx-auto max-w-6xl px-5 sm:px-8">
      <div className="flex items-center justify-between border-b border-[var(--border)] sm:border-0 sm:pt-3">
        <span className="hidden smallcaps text-[0.7rem] text-[var(--muted)] sm:inline">{site.tagline}</span>
        <Nav />
      </div>
      <h1 className="masthead pt-4 pb-2.5 sm:pt-5 md:pb-6 text-center leading-none text-[clamp(1.9rem,9.4vw,6.5rem)]">
        <Link href="/" className="whitespace-nowrap">{site.name}</Link>
      </h1>
      <p className="read pb-3.5 text-center text-[1.05rem] italic leading-none md:hidden">{site.motto}</p>
      <div className="folio smallcaps text-[0.65rem] sm:text-[0.7rem]">
        <div className="flex items-center justify-between gap-x-4">
          <span>{volume && number ? `Vol. ${volume}, No. ${number}` : "Vol. I"}</span>
          <span className="hidden text-[var(--accent)] md:inline">{site.motto}</span>
          <span>{date ?? site.tagline}</span>
        </div>
      </div>
    </header>
  )
}

/** Inside pages: the name small on the left, nav on the right (stacked on phones), one rule. */
export function SiteHeader() {
  return (
    <header className="mx-auto max-w-6xl px-5 sm:px-8 pt-4 sm:pt-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-x-8 border-b border-[var(--text)] md:pb-2">
        <Link href="/" className="masthead text-[1.9rem] sm:text-[2.1rem] leading-none whitespace-nowrap">{site.name}</Link>
        <Nav />
      </div>
    </header>
  )
}
