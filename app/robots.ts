import type { MetadataRoute } from "next"
import { IS_PROD, site } from "@/site.config"

export default function robots(): MetadataRoute.Robots {
  if (!IS_PROD) return { rules: { userAgent: "*", disallow: "/" } }
  return { rules: { userAgent: "*", allow: "/" }, sitemap: `${site.url}/sitemap.xml` }
}
