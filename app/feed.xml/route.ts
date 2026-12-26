import { site } from "@/site.config"
import { formatDate, getEditions } from "@/lib/content"

export const dynamic = "force-static"

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;")
}

/** RSS 2.0: one item per edition (samples drop out once launched, via getEditions). */
export function GET() {
  const editions = getEditions().slice(0, 50)
  const items = editions
    .map((e) => {
      const link = `${site.url}/editions/${e.date}`
      const desc = `${e.dek}\n\n${e.items.map((i, n) => `${n + 1}. ${i.title}`).join("\n")}`
      return `    <item>
      <title>${esc(e.headline)}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <pubDate>${new Date(`${e.date}T12:00:00Z`).toUTCString()}</pubDate>
      <description>${esc(desc)}</description>
      <category>No. ${e.number}, ${esc(formatDate(e.date))}</category>
    </item>`
    })
    .join("\n")
  const built = editions[0] ? new Date(`${editions[0].date}T12:00:00Z`).toUTCString() : new Date(0).toUTCString()
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${esc(site.name)}: ${esc(site.tagline)}</title>
    <link>${site.url}</link>
    <description>${esc(site.description)}</description>
    <language>en-us</language>
    <lastBuildDate>${built}</lastBuildDate>
    <atom:link href="${site.url}/feed.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } })
}
