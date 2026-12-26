import Link from "next/link"
import { SiteHeader } from "./_components/Masthead"

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <div className="mx-auto max-w-2xl px-5 sm:px-8 py-28 text-center">
        <p className="smallcaps text-xs text-[var(--muted)]">404</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">That page didn&apos;t make the edition.</h1>
        <p className="mt-4 text-[var(--muted)]">
          <Link href="/" className="link">Today&apos;s paper</Link> <span aria-hidden>·</span>{" "}
          <Link href="/editions" className="link">The archive</Link>
        </p>
      </div>
    </>
  )
}
