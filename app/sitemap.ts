import type { MetadataRoute } from "next"
import { site } from "@/site.config"
import { DESKS, getBuilders, getBuildersUsing, getCatalog, getDeskItems, getEditions, getMentions } from "@/lib/content"

const abs = (p: string) => `${site.url}${p === "/" ? "" : p}`

export default function sitemap(): MetadataRoute.Sitemap {
  const editions = getEditions()
  const latest = editions[0] ? new Date(`${editions[0].date}T12:00:00Z`) : undefined
  const fixed = site.pages.map((p) => ({
    url: abs(p.path),
    priority: p.priority,
    ...(latest && (p.path === "/" || p.path === "/editions") ? { lastModified: latest } : {}),
  }))
  const eds = editions.map((e) => ({
    url: abs(`/editions/${e.date}`),
    lastModified: new Date(`${e.date}T12:00:00Z`),
    priority: 0.7,
  }))
  const day = (d: string) => new Date(`${d}T12:00:00Z`)
  // Latest of the newest mention and the newest builder made with it (one or the other always exists)
  const cats = getCatalog().map((c) => {
    const dates = [getMentions(c.slug)[0]?.edition.date, getBuildersUsing(c.slug)[0]?.featured].filter((d): d is string => !!d)
    return { url: abs(`/catalog/${c.slug}`), lastModified: day(dates.sort().at(-1)!), priority: 0.4 }
  })
  // Desk pages always exist, but only list them once they have a story (no thin pages in the index)
  const desks = DESKS.flatMap((d) => {
    const latest = getDeskItems(d)[0]
    return latest ? [{ url: abs(`/desks/${d}`), lastModified: day(latest.edition.date), priority: 0.5 }] : []
  })
  const builders = getBuilders().map((b) => ({ url: abs(`/builders/${b.slug}`), lastModified: day(b.featured), priority: 0.5 }))
  return [...fixed, ...eds, ...desks, ...builders, ...cats]
}
