import type { MetadataRoute } from "next"
import { site } from "@/site.config"
import { getCatalog, getEditions, getMentions } from "@/lib/content"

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
  const cats = getCatalog().map((c) => ({
    url: abs(`/catalog/${c.slug}`),
    lastModified: new Date(`${getMentions(c.slug)[0].edition.date}T12:00:00Z`),
    priority: 0.4,
  }))
  return [...fixed, ...eds, ...cats]
}
