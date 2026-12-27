import { site } from "@/site.config"
import { formatDate, getEdition, getEditions } from "@/lib/content"
import { OG_SIZE, ogCard } from "@/lib/og"

export const alt = `${site.name}: today's lead story`
export const size = OG_SIZE
export const contentType = "image/png"

export function generateStaticParams() {
  return getEditions().map((e) => ({ date: e.date }))
}

export default async function EditionOgImage({ params }: { params: Promise<{ date: string }> }) {
  const e = getEdition((await params).date)
  return ogCard({ headline: e?.headline ?? site.description, left: e ? `No. ${e.number}` : site.tagline, right: e ? formatDate(e.date) : "", photo: e?.items[0].image?.file })
}
