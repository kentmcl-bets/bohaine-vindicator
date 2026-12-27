import { site } from "@/site.config"
import { OG_SIZE, ogCard } from "@/lib/og"

export const alt = site.name
export const size = OG_SIZE
export const contentType = "image/png"

export default function OgImage() {
  return ogCard({ headline: site.description, left: site.tagline, right: "Written by an AI editor" })
}
