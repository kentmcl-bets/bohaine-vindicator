import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { site } from "@/site.config"
import { getEdition, getEditions, getNeighbours, plainText } from "@/lib/content"
import { EditionView } from "../../_components/EditionView"
import { SiteHeader } from "../../_components/Masthead"

export const dynamicParams = false

export function generateStaticParams() {
  return getEditions().map((e) => ({ date: e.date }))
}

type Props = { params: Promise<{ date: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { date } = await params
  const e = getEdition(date)
  if (!e) return {}
  const path = `/editions/${e.date}`
  return {
    // Renders "Headline | The Bohaine Vindicator" via the layout title template
    title: e.headline,
    description: e.dek,
    alternates: { canonical: path },
    openGraph: { type: "article", title: e.headline, description: e.dek, url: path, publishedTime: `${e.date}T12:00:00Z` },
  }
}

export default async function EditionPage({ params }: Props) {
  const { date } = await params
  const edition = getEdition(date)
  if (!edition) notFound()
  const { prev, next } = getNeighbours(edition.date)
  const url = `${site.url}/editions/${edition.date}`
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: edition.headline,
    description: edition.dek,
    datePublished: `${edition.date}T12:00:00Z`,
    dateModified: `${edition.date}T12:00:00Z`,
    mainEntityOfPage: url,
    url,
    articleSection: "AI Builder News",
    author: { "@type": "Organization", name: site.name, url: site.url },
    publisher: { "@type": "NewsMediaOrganization", "@id": `${site.url}/#org`, name: site.name, url: site.url, logo: `${site.url}/icon` },
    ...(edition.items[0].image ? { image: `${site.url}/photos/${edition.items[0].image.file}` } : {}),
    isAccessibleForFree: true,
    articleBody: edition.items.map((i) => `${i.title}. ${plainText(i.body)}`).join("\n\n"),
  }
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <SiteHeader />
      <EditionView edition={edition} prev={prev} next={next} />
    </>
  )
}
