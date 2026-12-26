import type { Metadata } from "next"
import Link from "next/link"
import { site } from "@/site.config"
import { formatDate, getEditions, getLatestEdition, getNeighbours, volumeOf } from "@/lib/content"
import { EditionView } from "./_components/EditionView"
import { FollowBlock } from "./_components/FollowBlock"
import { Masthead } from "./_components/Masthead"
import { wireEditions } from "./_components/StillOnTheWire"

export const metadata: Metadata = { alternates: { canonical: "/" } }

export default function Home() {
  const edition = getLatestEdition()
  if (!edition) {
    return (
      <>
        <Masthead />
        <section className="soft-gradient mx-auto max-w-2xl px-5 sm:px-8 pt-16 pb-6 text-center">
          <p className="smallcaps text-xs text-[var(--accent)]">Coming soon</p>
          <h2 className="mt-3 text-3xl sm:text-4xl headline">First edition on the presses.</h2>
          <p className="mx-auto mt-4 max-w-xl text-lg text-[var(--muted)]">{site.description}</p>
          <p className="mt-6"><Link href="/about" className="link">What this is</Link></p>
        </section>
        <div className="mx-auto max-w-[44rem] px-5 sm:px-8"><FollowBlock /></div>
      </>
    )
  }
  const { prev } = getNeighbours(edition.date)
  return (
    <>
      <Masthead volume={volumeOf(edition)} number={edition.number} date={formatDate(edition.date)} />
      <EditionView edition={edition} where="front" prev={prev} wire={wireEditions(edition, getEditions())} />
    </>
  )
}
