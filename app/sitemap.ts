import type { MetadataRoute } from "next"
import { site } from "@/site.config"

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date()
  return site.pages.map((p) => ({
    url: `${site.url}${p.path === "/" ? "" : p.path}`,
    lastModified: now,
    priority: p.priority,
  }))
}
